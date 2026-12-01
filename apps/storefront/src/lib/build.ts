import { builderSlots, sampleProducts, type SampleProduct } from "@/data/catalog"
import { productAttrs } from "@/lib/product-attrs"

const slotImage = Object.fromEntries(builderSlots.map((slot) => [slot.name, slot.image]))

export type BuildSlot = {
  id: string
  name: string
  categories: string[]
  required: boolean
  image: string
}

export const buildSlots: BuildSlot[] = [
  { id: "cpu", name: "CPU", categories: ["cpu-intel", "cpu-amd"], required: true, image: slotImage.CPU },
  { id: "main", name: "Mainboard", categories: ["mainboard-intel", "mainboard-amd"], required: true, image: slotImage.Mainboard },
  { id: "ram", name: "RAM", categories: ["ram"], required: true, image: slotImage.RAM },
  { id: "vga", name: "Card màn hình", categories: ["vga-nvidia", "vga-amd"], required: false, image: slotImage["Card màn hình"] },
  { id: "ssd", name: "Ổ cứng SSD", categories: ["ssd"], required: true, image: slotImage["Ổ cứng SSD"] },
  { id: "hdd", name: "Ổ cứng HDD", categories: ["hdd"], required: false, image: slotImage["Ổ cứng HDD"] },
  { id: "psu", name: "Nguồn", categories: ["psu"], required: true, image: slotImage["Nguồn"] },
  { id: "case", name: "Case", categories: ["pc-case"], required: true, image: slotImage.Case },
  { id: "fan", name: "Quạt case", categories: ["case-fan"], required: false, image: slotImage["Quạt case"] },
  { id: "cool", name: "Tản nhiệt", categories: ["cooling"], required: true, image: slotImage["Tản nhiệt"] },
  { id: "monitor", name: "Màn hình", categories: ["monitor"], required: false, image: slotImage["Màn hình"] },
  { id: "kb", name: "Bàn phím", categories: ["keyboard"], required: false, image: slotImage["Bàn phím"] },
  { id: "mouse", name: "Chuột", categories: ["mouse"], required: false, image: slotImage["Chuột"] },
]

const formRank: Record<string, number> = { ITX: 1, mATX: 2, ATX: 3, "E-ATX": 4 }

export function productsForSlot(slot: BuildSlot) {
  return sampleProducts.filter((product) => slot.categories.includes(product.category) && product.price != null)
}

export function partDraw(product: SampleProduct) {
  const name = product.name
  if (product.category.startsWith("cpu")) {
    if (/7800X3D|14700|265K|9700|14600/i.test(name)) return 150
    if (/14100|\bi3\b|5600/i.test(name)) return 60
    return 105
  }
  if (product.category.startsWith("vga")) {
    if (/5080|5070 Ti|7900/i.test(name)) return 280
    if (/5070|4070|7800|9070|7700/i.test(name)) return 220
    return 130
  }
  if (product.category.startsWith("mainboard")) return 40
  if (product.category === "ram") return 8
  if (product.category === "ssd") return 6
  if (product.category === "hdd") return 8
  if (product.category === "cooling") return /aio/i.test(name) ? 12 : 5
  if (product.category === "case-fan") return /3 fan/i.test(name) ? 12 : 4
  return 0
}

export type ChosenPart = { slot: BuildSlot; product: SampleProduct | null }

export type BuildReview = {
  total: number
  draw: number
  recommended: number
  warnings: string[]
  missing: string[]
}

export function reviewBuild(parts: ChosenPart[]): BuildReview {
  const byId = new Map(parts.map((part) => [part.slot.id, part.product]))
  const chosen = parts.flatMap((part) => (part.product ? [part.product] : []))
  const draw = chosen.reduce((sum, product) => sum + partDraw(product), 0) + (chosen.length > 0 ? 40 : 0)
  const recommended = chosen.length > 0 ? Math.ceil((draw * 1.35) / 50) * 50 : 0
  const warnings: string[] = []
  const cpu = byId.get("cpu")
  const board = byId.get("main")
  const ram = byId.get("ram")
  const vga = byId.get("vga")
  const psu = byId.get("psu")
  const pcCase = byId.get("case")
  const cool = byId.get("cool")

  if (cpu && board) {
    const left = productAttrs(cpu).socket
    const right = productAttrs(board).socket
    if (left && right && left !== right) warnings.push(`CPU ${left} không cùng socket với main ${right}.`)
  }
  if (ram && board) {
    const left = productAttrs(ram).ramType
    const right = productAttrs(board).ramType
    if (left && right && left !== right) warnings.push(`RAM ${left} không khớp main ${right}.`)
  }
  if (board && pcCase) {
    const boardForm = productAttrs(board).form
    const caseForm = productAttrs(pcCase).form
    if (boardForm && caseForm && (formRank[boardForm] ?? 0) > (formRank[caseForm] ?? 0)) {
      warnings.push(`Main ${boardForm} lớn hơn case ${caseForm}.`)
    }
  }
  if (psu && recommended > 0 && (productAttrs(psu).watts ?? 0) < recommended) {
    warnings.push(`Nguồn ${productAttrs(psu).watts}W thấp hơn mức gợi ý ${recommended}W.`)
  }
  if (cpu && productAttrs(cpu).noGraphics && !vga) {
    warnings.push("CPU không có nhân đồ họa. Cần thêm card màn hình.")
  }
  if (cool && pcCase) {
    const form = productAttrs(pcCase).form
    const aio = /aio/i.test(cool.name)
    const size = cool.chips.join(" ")
    if (aio && form === "ITX" && /240|360/.test(size)) warnings.push("Case ITX khó gắn tản nước này.")
    if (aio && form === "mATX" && /360/.test(size)) warnings.push("Case mATX thường không gắn được AIO 360.")
  }

  return {
    total: chosen.reduce((sum, product) => sum + (product.price ?? 0), 0),
    draw,
    recommended,
    warnings,
    missing: parts.filter((part) => part.slot.required && !part.product).map((part) => part.slot.name),
  }
}

export function partNote(slotId: string, product: SampleProduct, chosen: Map<string, SampleProduct>) {
  const attrs = productAttrs(product)
  const cpu = chosen.get("cpu")
  const board = chosen.get("main")
  const ram = chosen.get("ram")
  const psuWatts = productAttrs(product).watts
  const pcCase = chosen.get("case")
  const cool = chosen.get("cool")
  const notes: string[] = []

  if (slotId === "main" && cpu) {
    const socket = productAttrs(cpu).socket
    if (socket && attrs.socket && socket !== attrs.socket) notes.push(`Khác socket ${socket} của CPU`)
  }
  if (slotId === "cpu" && board) {
    const socket = productAttrs(board).socket
    if (socket && attrs.socket && socket !== attrs.socket) notes.push(`Khác socket ${socket} của main`)
  }
  if (slotId === "ram" && board) {
    const ramType = productAttrs(board).ramType
    if (ramType && attrs.ramType && ramType !== attrs.ramType) notes.push(`Main đang chọn ${ramType}`)
  }
  if (slotId === "main" && ram) {
    const ramType = productAttrs(ram).ramType
    if (ramType && attrs.ramType && ramType !== attrs.ramType) notes.push(`RAM đang chọn ${ramType}, main này ${attrs.ramType}`)
  }
  if (slotId === "case" && board) {
    const boardForm = productAttrs(board).form
    if (boardForm && attrs.form && (formRank[boardForm] ?? 0) > (formRank[attrs.form] ?? 0)) {
      notes.push(`Nhỏ hơn main ${boardForm}`)
    }
  }
  if (slotId === "main" && pcCase) {
    const caseForm = productAttrs(pcCase).form
    if (caseForm && attrs.form && (formRank[attrs.form] ?? 0) > (formRank[caseForm] ?? 0)) {
      notes.push(`Lớn hơn case ${caseForm}`)
    }
  }
  if (slotId === "psu" && psuWatts) {
    const draft = new Map(chosen)
    draft.delete("psu")
    const draw = [...draft.values()].reduce((sum, item) => sum + partDraw(item), 0) + 40
    const recommended = Math.ceil((draw * 1.35) / 50) * 50
    if (draft.size > 0 && psuWatts < recommended) notes.push(`Thấp hơn mức gợi ý ${recommended}W`)
  }
  if (slotId === "cool" && pcCase) {
    const form = productAttrs(pcCase).form
    if (/aio/i.test(product.name) && form === "ITX" && /240|360/.test(product.chips.join(" "))) notes.push("Khó gắn vào case ITX")
    if (/aio/i.test(product.name) && form === "mATX" && /360/.test(product.chips.join(" "))) notes.push("Case mATX khó gắn AIO 360")
  }
  if (slotId === "case" && cool && /aio/i.test(cool.name)) {
    if (attrs.form === "ITX" && /240|360/.test(cool.chips.join(" "))) notes.push("Khó chứa tản nước đã chọn")
    if (attrs.form === "mATX" && /360/.test(cool.chips.join(" "))) notes.push("Khó chứa AIO 360 đã chọn")
  }
  return notes.length > 0 ? notes.join(". ") : null
}

export type BuildCheck = { label: string; detail: string; tone: "ok" | "wait" | "bad" }

export function buildChecks(parts: ChosenPart[]): BuildCheck[] {
  const review = reviewBuild(parts)
  const byId = new Map(parts.map((part) => [part.slot.id, part.product]))
  const cpu = byId.get("cpu") ?? null
  const board = byId.get("main") ?? null
  const ram = byId.get("ram") ?? null
  const vga = byId.get("vga") ?? null
  const psu = byId.get("psu") ?? null
  const pcCase = byId.get("case") ?? null
  const cool = byId.get("cool") ?? null
  const missingNames = review.missing.map((name) =>
    name === "Nguồn" && !psu && review.recommended > 0 ? `Nguồn (nên từ ${review.recommended}W)` : name,
  )
  const checks: BuildCheck[] = [
    {
      label: "Linh kiện bắt buộc",
      detail: missingNames.length > 0 ? `Thiếu: ${missingNames.join(", ")}.` : "Đã chọn đủ món bắt buộc.",
      tone: missingNames.length > 0 ? "wait" : "ok",
    },
  ]

  if (!cpu || !board) {
    const missing = [!cpu ? "CPU" : null, !board ? "mainboard" : null].filter(Boolean).join(" và ")
    checks.push({ label: "Socket CPU khớp main", detail: `Chưa chọn ${missing}.`, tone: "wait" })
  } else {
    const left = productAttrs(cpu).socket
    const right = productAttrs(board).socket
    const bad = Boolean(left && right && left !== right)
    checks.push({
      label: "Socket CPU khớp main",
      detail: bad ? `CPU ${left} khác main ${right}.` : left && right ? `Cùng socket ${left}.` : "Mã hàng chưa ghi socket.",
      tone: bad ? "bad" : "ok",
    })
  }

  if (!ram || !board) {
    checks.push({
      label: "RAM khớp main",
      detail: !ram && !board ? "Chưa chọn RAM và mainboard." : !ram ? "Chưa chọn RAM." : "Chưa chọn mainboard.",
      tone: "wait",
    })
  } else {
    const left = productAttrs(ram).ramType
    const right = productAttrs(board).ramType
    const bad = Boolean(left && right && left !== right)
    checks.push({
      label: "RAM khớp main",
      detail: bad ? `RAM ${left} không gắn được main ${right}.` : left && right ? `Cùng ${left}.` : "Mã hàng chưa ghi loại RAM.",
      tone: bad ? "bad" : "ok",
    })
  }

  if (!psu) {
    checks.push({
      label: "Nguồn",
      detail: review.recommended > 0 ? `Chưa chọn nguồn. Mức gợi ý từ ${review.recommended}W.` : "Chưa chọn nguồn.",
      tone: "wait",
    })
  } else {
    const watts = productAttrs(psu).watts ?? 0
    const bad = review.recommended > 0 && watts < review.recommended
    checks.push({
      label: "Nguồn",
      detail: bad ? `Nguồn ${watts}W thấp hơn mức gợi ý ${review.recommended}W.` : `Nguồn ${watts}W, mức gợi ý ${review.recommended}W.`,
      tone: bad ? "bad" : "ok",
    })
  }

  if (!pcCase || !board) {
    checks.push({
      label: "Case chứa được main",
      detail: !pcCase && !board ? "Chưa chọn case và mainboard." : !pcCase ? "Chưa chọn case." : "Chưa chọn mainboard.",
      tone: "wait",
    })
  } else {
    const boardForm = productAttrs(board).form
    const caseForm = productAttrs(pcCase).form
    const bad = Boolean(boardForm && caseForm && (formRank[boardForm] ?? 0) > (formRank[caseForm] ?? 0))
    checks.push({
      label: "Case chứa được main",
      detail: bad ? `Main ${boardForm} lớn hơn case ${caseForm}.` : boardForm && caseForm ? `Case ${caseForm} chứa được main ${boardForm}.` : "Mã hàng chưa ghi kích thước.",
      tone: bad ? "bad" : "ok",
    })
  }

  if (!cpu) {
    checks.push({ label: "Nhân đồ họa", detail: "Chưa chọn CPU.", tone: "wait" })
  } else if (productAttrs(cpu).noGraphics && !vga) {
    checks.push({ label: "Nhân đồ họa", detail: "CPU này không có nhân đồ họa. Cần chọn card màn hình.", tone: "wait" })
  } else if (productAttrs(cpu).noGraphics) {
    checks.push({ label: "Nhân đồ họa", detail: "Đã có card cho CPU không nhân đồ họa.", tone: "ok" })
  } else {
    checks.push({ label: "Nhân đồ họa", detail: vga ? "CPU có nhân đồ họa và đã thêm card." : "CPU có nhân đồ họa. Card là tuỳ chọn.", tone: "ok" })
  }

  if (cool && pcCase && /aio/i.test(cool.name)) {
    const form = productAttrs(pcCase).form
    const tight = (form === "ITX" && /240|360/.test(cool.chips.join(" "))) || (form === "mATX" && /360/.test(cool.chips.join(" ")))
    checks.push({
      label: "Tản và case",
      detail: tight ? "Case đã chọn khó gắn tản nước này." : "Tản nước vừa với case đã chọn.",
      tone: tight ? "bad" : "ok",
    })
  }

  return checks
}

export function budgetShares(parts: ChosenPart[]) {
  const rows = parts.flatMap((part) =>
    part.product?.price != null ? [{ id: part.slot.id, name: part.slot.name, amount: part.product.price }] : [],
  )
  const total = rows.reduce((sum, row) => sum + row.amount, 0)
  if (total === 0) return rows.map((row) => ({ ...row, pct: 0 }))
  const raw = rows.map((row) => (row.amount / total) * 100)
  const floors = raw.map((value) => Math.floor(value))
  let left = 100 - floors.reduce((sum, value) => sum + value, 0)
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction)
  for (const item of order) {
    if (left <= 0) break
    floors[item.index] += 1
    left -= 1
  }
  return rows.map((row, index) => ({ ...row, pct: floors[index] ?? 0 }))
}
