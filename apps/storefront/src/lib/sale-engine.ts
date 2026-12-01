import { createHash } from "node:crypto"

import { findProduct } from "@/lib/catalog"
import type { CatalogOpsFile } from "@/lib/catalog-ops"
import { putStock, readCatalogOps, stockOf, writeCatalogOps } from "@/lib/catalog-store"
import { overlayInventory, persistSale } from "@/lib/sale-db"
import {
  addressReady,
  applyPromo,
  draftProblems,
  holdHours,
  parseDraft,
  pickupPoint,
  shippingFee,
  type CheckoutDraft,
} from "@/lib/checkout-policy"
import { type OrderRecord, type OrderStatus } from "@/lib/order-model"
import { readPromos } from "@/lib/promo-store"
import { readShopSettings } from "@/lib/settings"
import { type Book, type Hold, readBook, writeBook } from "@/lib/sale-book"
import { withSaleLock } from "@/lib/sale-lock"

const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const holdMs = holdHours * 60 * 60 * 1000

type LineRequest = { handle: string; qty: number }
type Offer = { handle: string; name: string; price: number; image: string }
type Shortage = { handle: string; name: string; available: number; qty: number }

export type SaleFailure = {
  ok: false
  code: "stock" | "invalid" | "conflict" | "readonly"
  message: string
  shortages?: Shortage[]
}

export type Quote = {
  ok: true
  lines: (Offer & { qty: number; available: number })[]
  merchandise: number
  shippingFee: number
  discount: number
  promoLabel: string
  total: number
  pickupAddress: string
}

type Request = {
  key: string
  draft: CheckoutDraft
  payment: "cod" | "transfer"
  lines: LineRequest[]
}

export async function quoteSale(input: unknown): Promise<Quote | SaleFailure> {
  const parsed = parseRequest(input, false)
  if ("error" in parsed) return { ok: false, code: "invalid", message: parsed.error }
  return withSaleLock(async () => {
    const ops = await readOps()
    const book = await readBook()
    const before = structuredClone(ops)
    if (sweep(book, ops)) {
      const failed = await save(before, ops, book)
      if (failed) return { ok: false, code: "readonly", message: failed }
    }
    return priceRequest(ops, book, parsed)
  })
}

export async function placeSaleInBook(input: unknown): Promise<{ ok: true; replay: boolean; order: OrderRecord } | SaleFailure> {
  const parsed = parseRequest(input, true)
  if ("error" in parsed) return { ok: false, code: "invalid", message: parsed.error }
  return withSaleLock(async () => {
    const ops = await readOps()
    const book = await readBook()
    let before = structuredClone(ops)
    if (sweep(book, ops)) {
      const failed = await save(before, ops, book)
      if (failed) return { ok: false, code: "readonly", message: failed }
      before = structuredClone(ops)
    }
    const fingerprint = saleFingerprint(parsed)
    const existing = book.idempotency.find((row) => row.key === parsed.key)
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        return {
          ok: false,
          code: "conflict",
          message: "Phiên xác nhận này đã gắn với một nội dung đơn khác. Kiểm tra lại đơn rồi xác nhận lần nữa.",
        }
      }
      const order = book.orders.find((item) => item.code === existing.code)
      if (!order) return { ok: false, code: "conflict", message: "Không thấy đơn đã tạo cho phiên này." }
      return { ok: true, replay: true, order }
    }
    const priced = priceRequest(ops, book, parsed)
    if (!priced.ok) return priced
    const shortages = priced.lines.filter((line) => line.available < line.qty)
    if (shortages.length > 0) {
      return {
        ok: false,
        code: "stock",
        message: stockMessage(shortages),
        shortages,
      }
    }
    const now = new Date()
    const holdUntil = parsed.payment === "transfer" ? new Date(now.getTime() + holdMs).toISOString() : null
    const code = nextCode(book.orders.map((order) => order.code), now)
    const pickup = await pickupAddress()
    const order: OrderRecord = {
      code,
      createdAt: now.toISOString(),
      name: parsed.draft.name,
      phone: parsed.draft.phone,
      email: parsed.draft.email,
      citizenId: parsed.draft.citizenId,
      fulfillment: parsed.draft.fulfillment,
      city: parsed.draft.city,
      district: parsed.draft.fulfillment === "pickup" ? "" : parsed.draft.district,
      address: parsed.draft.fulfillment === "pickup" ? pickup : parsed.draft.address,
      note: orderNote(parsed.draft),
      install: parsed.draft.install,
      receiverName: parsed.draft.otherReceiver ? parsed.draft.receiverName : "",
      receiverPhone: parsed.draft.otherReceiver ? parsed.draft.receiverPhone : "",
      payment: parsed.payment,
      paymentStatus: parsed.payment === "transfer" ? "unpaid" : "cod_due",
      shippingFee: priced.shippingFee,
      discount: priced.discount,
      holdUntil,
      idempotencyKey: parsed.key,
      lines: priced.lines.map((line) => ({
        handle: line.handle,
        name: line.name,
        price: line.price,
        qty: line.qty,
        image: line.image,
      })),
      total: priced.total,
      status: parsed.payment === "transfer" ? "awaiting_payment" : "new",
    }
    for (const line of order.lines) {
      if (sellable(ops, book, line.handle) < line.qty) {
        return { ok: false, code: "stock", message: `${line.name} vừa không đủ số lượng. Đơn chưa được tạo.` }
      }
    }
    for (const line of order.lines) {
      book.holds.push({
        orderCode: code,
        handle: line.handle,
        qty: line.qty,
        state: parsed.payment === "transfer" ? "held" : "committed",
        restorable: true,
        expiresAt: holdUntil,
      })
    }
    book.orders.unshift(order)
    book.idempotency.unshift({ key: parsed.key, fingerprint, code })
    const failed = await save(before, ops, book)
    if (failed) return { ok: false, code: "readonly", message: failed }
    return { ok: true, replay: false, order }
  })
}

export async function transitionOrder(code: string, next: OrderStatus) {
  return withSaleLock(async () => {
    const ops = await readOps()
    const book = await readBook()
    let before = structuredClone(ops)
    if (sweep(book, ops)) {
      const failed = await save(before, ops, book)
      if (failed) return { ok: false as const, message: failed }
      before = structuredClone(ops)
    }
    const order = book.orders.find((item) => item.code === code)
    if (!order) return { ok: false as const, message: "Không thấy đơn." }
    if (order.status === next) return { ok: true as const, message: "Trạng thái không đổi." }
    if (next === "new" || next === "awaiting_payment") {
      return { ok: false as const, message: "Không đưa đơn về bước vừa tạo." }
    }
    if (order.status === "cancelled" || order.status === "expired") {
      return { ok: false as const, message: "Đơn đã đóng, không đổi tiếp." }
    }
    if (next === "cancelled" || next === "expired") {
      const sealed = book.holds.some((hold) => hold.orderCode === code && hold.state !== "released" && !hold.restorable)
      releaseOrder(ops, book, code)
      order.status = next
      const failed = await save(before, ops, book)
      if (failed) return { ok: false as const, message: failed }
      return {
        ok: true as const,
        message: sealed ? "Đã hủy đơn. Hàng đã xuất kho nên không cộng lại tồn." : "Đã hủy và trả hàng về kho.",
      }
    }
    if (next === "confirmed" && order.payment === "transfer" && order.paymentStatus === "unpaid") {
      markPaid(book, order)
    }
    if (next === "shipping" || next === "done") sealOrder(ops, book, code)
    if (next === "done" && order.payment === "cod") order.paymentStatus = "paid"
    order.status = next
    const failed = await save(before, ops, book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, message: "Đã cập nhật đơn." }
  })
}

export async function recordPaymentInBook(code: string) {
  return withSaleLock(async () => {
    const ops = await readOps()
    const book = await readBook()
    let before = structuredClone(ops)
    if (sweep(book, ops)) {
      const failed = await save(before, ops, book)
      if (failed) return { ok: false as const, message: failed }
      before = structuredClone(ops)
    }
    const order = book.orders.find((item) => item.code === code)
    if (!order) return { ok: false as const, message: "Không thấy đơn." }
    if (order.payment !== "transfer") return { ok: false as const, message: "Đơn tiền mặt thu khi giao, không ghi nhận trước." }
    if (order.status === "cancelled" || order.status === "expired") {
      return { ok: false as const, message: "Đơn không còn hiệu lực để nhận tiền." }
    }
    if (order.paymentStatus === "paid") return { ok: true as const, message: "Đơn đã ghi nhận tiền trước đó." }
    markPaid(book, order)
    const failed = await save(before, ops, book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, message: "Đã ghi nhận tiền và giữ hàng cho đơn này." }
  })
}

export async function findOrderForCustomer(code: string, phone: string) {
  const digits = phone.replace(/\D/g, "")
  try {
    return await withSaleLock(async () => {
      const ops = await readOps()
      const book = await readBook()
      const before = structuredClone(ops)
      if (sweep(book, ops)) await save(before, ops, book)
      return present(book.orders.find((order) => order.code.toLowerCase() === code.trim().toLowerCase() && order.phone === digits) ?? null)
    })
  } catch {
    const book = await readBook().catch(() => null)
    if (!book) return null
    return present(book.orders.find((order) => order.code.toLowerCase() === code.trim().toLowerCase() && order.phone === digits) ?? null)
  }
}

function present(order: OrderRecord | null) {
  if (!order) return null
  if (order.status === "awaiting_payment" && order.holdUntil && Date.parse(order.holdUntil) <= Date.now()) {
    return { ...order, status: "expired" as const }
  }
  return order
}

function priceRequest(ops: CatalogOpsFile, book: Book, parsed: Request): Quote | SaleFailure {
  const rules = readPromos()
  const problem = draftProblems(parsed.draft, rules)
  if (problem) return { ok: false, code: "invalid", message: problem }
  if (!addressReady(parsed.draft)) return { ok: false, code: "invalid", message: "Chưa đủ địa chỉ để tính phí vận chuyển." }
  const lines = []
  for (const line of parsed.lines) {
    const item = offer(ops, line.handle)
    if (!item) return { ok: false, code: "invalid", message: "Một sản phẩm trong giỏ không còn bán." }
    const available = sellable(ops, book, line.handle)
    lines.push({ ...item, qty: line.qty, available })
  }
  if (lines.length === 0) return { ok: false, code: "invalid", message: "Chưa có sản phẩm để đặt." }
  const merchandise = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  const promo = applyPromo(parsed.draft.promo, merchandise, shippingFee(parsed.draft), rules)
  if (!promo) return { ok: false, code: "invalid", message: "Mã giảm không dùng được." }
  return {
    ok: true,
    lines,
    merchandise,
    shippingFee: promo.fee,
    discount: promo.discount,
    promoLabel: promo.label,
    total: Math.max(0, merchandise - promo.discount + promo.fee),
    pickupAddress: pickupPoint.address,
  }
}

function orderNote(draft: CheckoutDraft) {
  const bits = [draft.note]
  if (draft.fulfillment === "delivery" && draft.shipping === "fast") bits.push("Giao nhanh.")
  if (draft.installment) bits.push("Muốn trả góp, cửa hàng gọi xác nhận hồ sơ.")
  if (draft.invoice) bits.push(`Hóa đơn ${draft.company}, MST ${draft.taxCode}.`)
  if (draft.promo.trim()) bits.push(`Mã ${draft.promo.trim().toUpperCase()}.`)
  return bits.filter(Boolean).join(" ").slice(0, 300)
}

function offer(ops: CatalogOpsFile, handle: string): Offer | null {
  const created = ops.created.find((item) => item.handle === handle)
  if (created) {
    if (created.hidden || created.price == null) return null
    return { handle, name: created.name, price: created.price, image: created.image || "/media/ram.jpg" }
  }
  const product = findProduct(handle)
  if (!product || product.price == null || product.hidden) return null
  const patch = ops.items[handle]
  if (patch?.hidden || patch?.price === null) return null
  return {
    handle,
    name: patch?.name || product.name,
    price: typeof patch?.price === "number" ? patch.price : product.price,
    image: patch?.image || product.image,
  }
}

function sweep(book: Book, ops: CatalogOpsFile, now = Date.now()) {
  let changed = false
  for (const hold of book.holds) {
    if (hold.state !== "held" || !hold.expiresAt || Date.parse(hold.expiresAt) > now) continue
    releaseHold(ops, hold)
    changed = true
  }
  for (const order of book.orders) {
    if (order.status !== "awaiting_payment") continue
    const holds = book.holds.filter((hold) => hold.orderCode === order.code)
    if (holds.length > 0 && holds.every((hold) => hold.state === "released")) {
      order.status = "expired"
      changed = true
    }
  }
  return changed
}

function releaseOrder(ops: CatalogOpsFile, book: Book, code: string) {
  for (const hold of book.holds) {
    if (hold.orderCode === code) releaseHold(ops, hold)
  }
}

function releaseHold(_ops: CatalogOpsFile, hold: Hold) {
  if (hold.state === "released" || !hold.restorable) return
  hold.state = "released"
  hold.restorable = false
}

export async function sellableStock(handles: string[]) {
  const ops = await readOps()
  const book = await readBook()
  return handles.slice(0, 30).map((handle) => ({ handle, available: sellable(ops, book, handle) }))
}

export async function withSellable<T extends { handle: string; stock: number }>(products: T[]) {
  const ops = await readOps()
  const book = await readBook()
  return products.map((product) => ({ ...product, stock: sellable(ops, book, product.handle) }))
}

export async function reservedCounts() {
  const ops = await readOps()
  const book = await readBook()
  const counts: Record<string, number> = {}
  for (const hold of book.holds) {
    if (hold.handle in counts) continue
    const onHand = stockOf(ops, hold.handle) ?? 0
    counts[hold.handle] = Math.max(0, onHand - sellable(ops, book, hold.handle))
  }
  return counts
}

function sellable(ops: CatalogOpsFile, book: Book, handle: string, now = Date.now()) {
  const onHand = stockOf(ops, handle) ?? 0
  const held = book.holds.reduce((sum, hold) => {
    if (hold.handle !== handle || hold.state === "released" || !hold.restorable) return sum
    if (hold.state === "held" && hold.expiresAt && Date.parse(hold.expiresAt) <= now) return sum
    return sum + hold.qty
  }, 0)
  return Math.max(0, onHand - held)
}

function sealOrder(ops: CatalogOpsFile, book: Book, code: string) {
  for (const hold of book.holds) {
    if (hold.orderCode !== code || hold.state === "released" || !hold.restorable) continue
    const current = stockOf(ops, hold.handle)
    if (current != null) putStock(ops, hold.handle, current - hold.qty)
    hold.state = "committed"
    hold.restorable = false
    hold.expiresAt = null
  }
}

function markPaid(book: Book, order: OrderRecord) {
  order.paymentStatus = "paid"
  order.holdUntil = null
  if (order.status === "awaiting_payment") order.status = "confirmed"
  for (const hold of book.holds) {
    if (hold.orderCode !== order.code || hold.state !== "held") continue
    hold.state = "committed"
    hold.expiresAt = null
  }
}

async function pickupAddress() {
  try {
    const shop = await readShopSettings()
    return shop.address || pickupPoint.address
  } catch {
    return pickupPoint.address
  }
}

async function readOps() {
  const ops = await readCatalogOps()
  await overlayInventory(ops)
  return ops
}

async function save(before: CatalogOpsFile, ops: CatalogOpsFile, book: Book) {
  if (process.env.DATABASE_URL) {
    try {
      await persistSale(before, ops, book)
      return null
    } catch (error) {
      return persistMessage(error)
    }
  }
  const stockChanged = JSON.stringify(before) !== JSON.stringify(ops)
  try {
    if (stockChanged) await writeCatalogOps(ops)
    try {
      await writeBook(book)
    } catch (error) {
      if (stockChanged) await writeCatalogOps(before).catch(() => undefined)
      return persistMessage(error)
    }
    return null
  } catch (error) {
    return persistMessage(error)
  }
}

function persistMessage(error: unknown) {
  console.error(error)
  const code = (error as NodeJS.ErrnoException).code
  if (code === "EROFS" || code === "EPERM" || code === "EACCES") {
    return "Máy chủ không ghi được sổ bán, nên đơn chưa được tạo và tồn không đổi."
  }
  return "Chưa ghi được sổ bán. Đơn chưa được tạo."
}

function parseRequest(input: unknown, requireKey: boolean): Request | { error: string } {
  if (!input || typeof input !== "object") return { error: "Thiếu nội dung đơn." }
  const raw = input as { idempotencyKey?: unknown; draft?: unknown; payment?: unknown; lines?: unknown }
  const key = typeof raw.idempotencyKey === "string" ? raw.idempotencyKey : ""
  if (requireKey && !keyPattern.test(key)) return { error: "Thiếu mã phiên xác nhận. Mở lại bước xác nhận." }
  if (raw.payment !== "cod" && raw.payment !== "transfer") return { error: "Chọn tiền mặt khi nhận hoặc chuyển khoản." }
  const draft = parseDraft(raw.draft)
  if (!draft) return { error: "Thông tin giao nhận chưa đủ." }
  const lines = parseLines(raw.lines)
  if ("error" in lines) return lines
  return { key, draft, payment: raw.payment, lines }
}

function parseLines(value: unknown): LineRequest[] | { error: string } {
  if (!Array.isArray(value) || value.length === 0) return { error: "Chưa có sản phẩm để đặt." }
  if (value.length > 30) return { error: "Đơn quá nhiều dòng." }
  const map = new Map<string, number>()
  for (const row of value) {
    if (!row || typeof row !== "object") return { error: "Một dòng trong giỏ không hợp lệ." }
    const handle = String((row as { handle?: unknown }).handle ?? "")
    const qty = Math.round(Number((row as { qty?: unknown }).qty))
    if (!/^[a-z0-9-]{3,60}$/.test(handle) || !Number.isFinite(qty) || qty < 1 || qty > 99) {
      return { error: "Một dòng trong giỏ không hợp lệ." }
    }
    map.set(handle, Math.min(99, (map.get(handle) ?? 0) + qty))
  }
  return [...map].map(([handle, qty]) => ({ handle, qty }))
}

function saleFingerprint(parsed: Request) {
  return createHash("sha256")
    .update(JSON.stringify({
      lines: parsed.lines.map((line) => [line.handle, line.qty]),
      draft: parsed.draft,
      payment: parsed.payment,
    }))
    .digest("hex")
}

function nextCode(existing: string[], now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Saigon",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "00"
  const prefix = `YN${pick("year")}${pick("month")}${pick("day")}`
  const taken = new Set(existing)
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`
    if (!taken.has(code)) return code
  }
  return `${prefix}${Date.now().toString().slice(-6)}`
}

function stockMessage(lines: { name: string; available: number; qty: number }[]) {
  const first = lines[0]
  if (!first) return "Không đủ hàng. Đơn chưa được tạo."
  if (first.available <= 0) return `${first.name} vừa hết hàng. Đơn chưa được tạo, chưa thu tiền.`
  return `${first.name} chỉ còn ${first.available}, giỏ đang chọn ${first.qty}. Đơn chưa được tạo.`
}
