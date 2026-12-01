import { copyFile, rm } from "node:fs/promises"
import assert from "node:assert/strict"

import { catalogProducts } from "@/data/catalog"
import { confirmRegisterInBook, confirmResetInBook, loginWithPassword, startRegisterInBook, startResetInBook } from "@/lib/account-engine"
import { deliverCode, smsBody } from "@/lib/otp-delivery"
import { putStock, readCatalogOps, stockOf, writeCatalogOps } from "@/lib/catalog-store"
import { emptyDraft, type CheckoutDraft } from "@/lib/checkout-policy"
import { readBook, writeBook } from "@/lib/sale-book"
import { findOrderForCustomer, placeSaleInBook, transitionOrder } from "@/lib/sale-engine"

const opsPath = "src/data/catalog-ops.json"
const bookPath = "src/data/sale-book.json"
const backup = "/tmp/yn-catalog-ops.backup.json"

const priced = catalogProducts.filter((product) => product.price != null && !product.hidden)
const [first, second] = priced
if (!first || !second) throw new Error("Thiếu sản phẩm có giá để kiểm tra.")

const draft: CheckoutDraft = {
  ...emptyDraft,
  name: "Lê Minh",
  phone: "0901437001",
  email: "le.minh@example.com",
  city: "TP. Hồ Chí Minh",
  district: "Gia Định",
  address: "280/47/8 Bùi Hữu Nghĩa",
}

function request(handle: string, qty: number, key: string, payment: "cod" | "transfer" = "cod", extra?: Partial<CheckoutDraft>) {
  return {
    idempotencyKey: key,
    payment,
    draft: { ...draft, ...extra },
    lines: [{ handle, qty }],
  }
}

async function setStock(handle: string, stock: number) {
  const ops = await readCatalogOps()
  putStock(ops, handle, stock)
  if (process.env.DATABASE_URL) {
    const { upsertInventory } = await import("../src/lib/sale-db")
    await upsertInventory(handle, stock)
    return
  }
  await writeCatalogOps(ops)
}

async function stock(handle: string) {
  if (process.env.DATABASE_URL) {
    const { readOnHand } = await import("../src/lib/sale-db")
    const onHand = await readOnHand(handle)
    if (onHand != null) return onHand
  }
  return stockOf(await readCatalogOps(), handle)
}

async function sellable(handle: string) {
  const onHand = (await stock(handle)) ?? 0
  const book = await readBook()
  const now = Date.now()
  const held = book.holds.reduce((sum, hold) => {
    if (hold.handle !== handle || hold.state === "released") return sum
    if (hold.state === "held" && hold.expiresAt && Date.parse(hold.expiresAt) <= now) return sum
    return sum + hold.qty
  }, 0)
  return Math.max(0, onHand - held)
}

async function main() {
  assert.equal(smsBody("CODE la ma xac nhan YN Store cua ban", "123456"), "123456 la ma xac nhan YN Store cua ban")
  assert.equal(smsBody("Ma {CODE} cua ban", "123456"), "Ma 123456 cua ban")
  if (!process.env.SMTP_HOST && !process.env.SMTP_PASSWORD && !process.env.ESMS_API_KEY) {
    const blockedMail = await deliverCode({ channel: "email", target: "a@example.com", code: "123456", requestId: "sale-check-mail" })
    const blockedSms = await deliverCode({ channel: "phone", target: "0901437001", code: "123456", requestId: "sale-check-sms" })
    const foreign = await deliverCode({ channel: "phone", target: "+6591234567", code: "123456", requestId: "sale-check-foreign" })
    assert.equal(blockedMail.ok, false)
    assert.equal(blockedSms.ok, false)
    assert.equal(foreign.ok, false)
  }
  process.env.OTP_DELIVERY = "skip"

  await copyFile(opsPath, backup)
  await rm(bookPath, { force: true })
  if (process.env.DATABASE_URL) {
    const { resetSaleTables } = await import("../src/lib/sale-db")
    await resetSaleTables()
  }
  const keys = new Set<string>()
  const key = () => {
    const value = crypto.randomUUID()
    keys.add(value)
    return value
  }

  await setStock(first.handle, 3)
  const created = await placeSaleInBook(request(first.handle, 1, key()))
  assert.equal(created.ok, true)
  if (!created.ok) return
  assert.equal(await sellable(first.handle), 2)
  const replay = await placeSaleInBook(request(first.handle, 1, created.order.idempotencyKey))
  assert.equal(replay.ok, true)
  if (!replay.ok) return
  assert.equal(replay.replay, true)
  assert.equal(replay.order.code, created.order.code)
  assert.equal(await sellable(first.handle), 2)
  const conflict = await placeSaleInBook(request(first.handle, 1, created.order.idempotencyKey, "transfer"))
  assert.equal(conflict.ok, false)
  if (conflict.ok) return
  assert.equal(conflict.code, "conflict")
  assert.equal(await sellable(first.handle), 2)
  await transitionOrder(created.order.code, "cancelled")
  assert.equal(await sellable(first.handle), 3)

  await setStock(first.handle, 1)
  await setStock(second.handle, 0)
  const both = await placeSaleInBook({
    idempotencyKey: key(),
    payment: "cod",
    draft,
    lines: [
      { handle: first.handle, qty: 1 },
      { handle: second.handle, qty: 1 },
    ],
  })
  assert.equal(both.ok, false)
  if (both.ok) return
  assert.equal(both.code, "stock")
  assert.equal(await sellable(first.handle), 1)
  assert.equal(await sellable(second.handle), 0)

  await setStock(first.handle, 1)
  const raced = await Promise.all([
    placeSaleInBook(request(first.handle, 1, key())),
    placeSaleInBook(request(first.handle, 1, key())),
  ])
  const won = raced.filter((item) => item.ok)
  const lost = raced.filter((item) => !item.ok)
  assert.equal(won.length, 1)
  assert.equal(lost.length, 1)
  assert.equal(lost[0]?.ok, false)
  if (lost[0]?.ok !== false) return
  assert.equal(lost[0].code, "stock")
  assert.equal(await sellable(first.handle), 0)

  const winner = won[0]
  if (!winner?.ok) return
  const cancelled = await transitionOrder(winner.order.code, "cancelled")
  assert.equal(cancelled.ok, true)
  assert.equal(await sellable(first.handle), 1)
  await transitionOrder(winner.order.code, "cancelled")
  assert.equal(await sellable(first.handle), 1)

  await setStock(first.handle, 5)
  const crowd = await Promise.all(Array.from({ length: 8 }, () => placeSaleInBook(request(first.handle, 1, key()))))
  assert.equal(crowd.filter((item) => item.ok).length, 5)
  assert.equal(crowd.filter((item) => !item.ok).length, 3)
  assert.equal(await sellable(first.handle), 0)
  assert.equal(await stock(first.handle), 5)
  const shipped = crowd.find((item) => item.ok)
  if (!shipped?.ok) return
  const shipping = await transitionOrder(shipped.order.code, "shipping")
  assert.equal(shipping.ok, true)
  assert.equal(await stock(first.handle), 4)
  assert.equal(await sellable(first.handle), 0)
  const lateCancel = await transitionOrder(shipped.order.code, "cancelled")
  assert.equal(lateCancel.ok, true)
  if (!lateCancel.ok) return
  assert.match(lateCancel.message, /không cộng lại/)
  assert.equal(await stock(first.handle), 4)
  assert.equal(await sellable(first.handle), 0)

  await setStock(second.handle, 2)
  const transfer = await placeSaleInBook(request(second.handle, 1, key(), "transfer"))
  assert.equal(transfer.ok, true)
  if (!transfer.ok) return
  assert.equal(transfer.order.status, "awaiting_payment")
  assert.equal(transfer.order.paymentStatus, "unpaid")
  assert.equal(await sellable(second.handle), 1)
  const book = await readBook()
  const past = new Date(Date.now() - 60_000).toISOString()
  const order = book.orders.find((item) => item.code === transfer.order.code)
  if (!order) throw new Error("Không thấy đơn chuyển khoản.")
  order.holdUntil = past
  for (const hold of book.holds) {
    if (hold.orderCode === order.code) hold.expiresAt = past
  }
  await writeBook(book)
  const expired = await findOrderForCustomer(order.code, order.phone)
  assert.equal(expired?.status, "expired")
  assert.equal(await sellable(second.handle), 2)
  await findOrderForCustomer(order.code, order.phone)
  assert.equal(await sellable(second.handle), 2)

  const email = `sale-check-${Date.now()}@example.com`
  const password = "matkhau123"
  const started = await startRegisterInBook({ name: "Lê Minh", target: email, password })
  assert.equal(started.ok, true)
  if (!started.ok || !started.devCode) throw new Error("Không có mã dev.")
  const rawBook = JSON.stringify(await readBook())
  assert.equal(rawBook.includes(`"${started.devCode}"`), false)
  assert.equal(rawBook.includes(password), false)
  const wrong = await confirmRegisterInBook(started.challengeId, "000000")
  assert.equal(wrong.ok, false)
  const verified = await confirmRegisterInBook(started.challengeId, started.devCode)
  assert.equal(verified.ok, true)
  if (!verified.ok) return
  assert.equal(typeof verified.token, "string")
  const badLogin = await loginWithPassword(email, "sai-mat-khau")
  assert.equal(badLogin.ok, false)
  const goodLogin = await loginWithPassword(email, password)
  assert.equal(goodLogin.ok, true)

  const national = `9${String(Date.now()).slice(-8)}`
  const phoneStart = await startRegisterInBook({ name: "Lê Minh", target: `+84${national}`, password })
  assert.equal(phoneStart.ok, true)
  if (!phoneStart.ok || !phoneStart.devCode) throw new Error("Không có mã cho số điện thoại.")
  const phoneAccount = await confirmRegisterInBook(phoneStart.challengeId, phoneStart.devCode)
  assert.equal(phoneAccount.ok, true)
  assert.equal((await loginWithPassword(`0${national}`, password)).ok, true)
  assert.equal((await loginWithPassword(`+84 ${national}`, password)).ok, true)

  const missing = await startResetInBook("khong-co@example.com")
  assert.equal(missing.ok, true)
  if (!missing.ok) return
  assert.equal(missing.challengeId, "")
  assert.equal(missing.devCode, undefined)
  const reset = await startResetInBook(email)
  assert.equal(reset.ok, true)
  if (!reset.ok || !reset.devCode) throw new Error("Không có mã đặt lại.")
  const changed = await confirmResetInBook(reset.challengeId, reset.devCode, "matkhaumoi1")
  assert.equal(changed.ok, true)
  if (!changed.ok) return
  assert.equal("token" in changed, false)
  assert.equal((await loginWithPassword(email, password)).ok, false)
  assert.equal((await loginWithPassword(email, "matkhaumoi1")).ok, true)

  const other = `lock-${Date.now()}@example.com`
  const locked = await startRegisterInBook({ name: "Trần An", target: other, password: "matkhau123" })
  if (!locked.ok || !locked.devCode) throw new Error("Không tạo được mã để khóa.")
  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await confirmRegisterInBook(locked.challengeId, "111111")).ok, false)
  }
  assert.equal((await confirmRegisterInBook(locked.challengeId, locked.devCode)).ok, false)

  console.log("sale-check ok", { orders: (await readBook()).orders.length, product: first.handle })
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await copyFile(backup, opsPath).catch(() => undefined)
    if (process.env.DATABASE_URL) {
      const { resetSaleTables } = await import("../src/lib/sale-db")
      await resetSaleTables().catch(() => undefined)
    }
    await rm(bookPath, { force: true })
    await rm(`${bookPath}.tmp`, { force: true })
    await rm("src/data/sale-book.lock", { force: true })
  })
