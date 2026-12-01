import type { SampleProduct } from "@/data/catalog"
import { productFacts } from "@/lib/product-facts"

export type ProductAttrs = {
  brand: string
  socket?: string
  ramType?: string
  form?: string
  watts?: number
  vram?: string
  series?: string
  capacity?: string
  bus?: string
  interface?: string
  panel?: string
  refresh?: string
  resolution?: string
  screen?: string
  layout?: string
  connection?: string
  cooler?: string
  coolSize?: string
  psuGrade?: string
  purpose?: string
  platform?: string
  line?: string
  cores?: string
  generation?: string
  chipset?: string
  kit?: string
  modular?: string
  drive?: string
  spin?: string
  ssdGen?: string
  keyType?: string
  switchType?: string
  pointer?: string
  caseFront?: string
  mount?: string
  audio?: string
  hz?: number
  inch?: number
  noGraphics: boolean
}

const cache = new Map<string, ProductAttrs>()

export function clearProductAttrs() {
  cache.clear()
}

export function productFamily(category: string) {
  if (category.startsWith("vga")) return "vga"
  if (category.startsWith("cpu")) return "cpu"
  if (category.startsWith("mainboard")) return "mainboard"
  if (category === "pc-ynstore") return "pc"
  return category
}

export function productAttrs(product: SampleProduct): ProductAttrs {
  const cached = cache.get(product.handle)
  if (cached) return cached
  const facts = productFacts(product)
  const spec = (label: string) => facts.specs.find((item) => item.label === label)?.value
  const text = `${product.name} ${product.chips.join(" ")}`
  const socket = (spec("Socket") ?? spec("Socket main"))?.replace(/\s/g, "").toUpperCase()
  const ramType = `${spec("RAM") ?? ""} ${spec("Thế hệ") ?? ""} ${text}`.match(/DDR[45]/i)?.[0].toUpperCase()
  const form = normalizeForm(`${spec("Kích thước") ?? ""} ${product.chips.join(" ")}`)
  const watts = numberOf(spec("Công suất"))
  const capacity = spec("Dung lượng")?.replace(/\s/g, "").toUpperCase()
  const refresh = spec("Tần số")
  const attrs: ProductAttrs = {
    brand: facts.brand,
    socket,
    ramType,
    form:
      product.category === "pc-case" || product.category.startsWith("mainboard") ? form : undefined,
    watts: product.category === "psu" ? watts : undefined,
    vram: product.category.startsWith("vga")
      ? product.chips.find((chip) => /^\d+\s*GB$/i.test(chip))?.replace(/\s/g, "").toUpperCase()
      : undefined,
    series: seriesOf(product.name),
    capacity:
      product.category === "ram" || product.category === "ssd" || product.category === "hdd"
        ? capacity
        : undefined,
    bus: spec("Bus"),
    interface: product.category === "ssd" ? spec("Giao tiếp") : undefined,
    panel: spec("Tấm nền"),
    refresh,
    resolution:
      spec("Độ phân giải") ??
      (product.category === "monitor" && !/2k|4k|ultrawide/i.test(text) ? "Full HD" : undefined),
    screen: product.category === "monitor" ? spec("Kích thước") : undefined,
    layout: spec("Layout"),
    connection: spec("Kết nối"),
    cooler: product.category === "cooling" ? spec("Loại") : undefined,
    coolSize: product.category === "cooling" || product.category === "case-fan" ? spec("Kích thước") : undefined,
    psuGrade: spec("Chuẩn"),
    purpose: purposeOf(product),
    platform: platformOf(product),
    line: product.category.startsWith("vga") ? lineOf(product.name) : undefined,
    cores: product.category.startsWith("cpu") ? spec("Nhân") : undefined,
    generation: product.category.startsWith("cpu") ? spec("Thế hệ") : undefined,
    chipset: product.category.startsWith("mainboard") ? spec("Chipset") : undefined,
    kit: product.category === "ram" ? spec("Kit") : undefined,
    modular: product.category === "psu" ? spec("Dây") : undefined,
    drive: product.category === "ssd" || product.category === "hdd" ? spec("Form") : undefined,
    spin: product.category === "hdd" ? spec("Vòng quay") : undefined,
    ssdGen: product.category === "ssd" ? spec("Chuẩn") : undefined,
    keyType: product.category === "keyboard" ? spec("Loại") : undefined,
    switchType: product.category === "keyboard" ? spec("Switch") : undefined,
    pointer: product.category === "mouse" ? spec("Dạng") : undefined,
    caseFront: product.category === "pc-case" ? spec("Mặt trước") : undefined,
    mount: product.category === "arm-monitor-stand" ? spec("Kiểu gắn") : undefined,
    audio: product.category === "speaker" ? spec("Cấu hình") : undefined,
    hz: numberOf(refresh),
    inch: product.category === "monitor" ? numberOf(spec("Kích thước")) : undefined,
    noGraphics: spec("Nhân đồ họa") === "Không",
  }
  cache.set(product.handle, attrs)
  return attrs
}

export function productFamilyOf(product: SampleProduct) {
  return productFamily(product.category)
}

function purposeOf(product: SampleProduct) {
  if (product.useCase === "gaming") return "Gaming"
  if (product.useCase === "office") return "Văn phòng"
  if (product.useCase === "creator") return "Đồ họa"
  if (/văn phòng/i.test(product.name)) return "Văn phòng"
  if (/gaming/i.test(product.name)) return "Gaming"
  if (/đồ họa/i.test(product.name)) return "Đồ họa"
  return undefined
}

function platformOf(product: SampleProduct) {
  if (product.category.startsWith("vga")) return product.category.endsWith("amd") ? "AMD" : "NVIDIA"
  if (product.category.startsWith("cpu") || product.category.startsWith("mainboard")) {
    return product.category.includes("amd") ? "AMD" : "Intel"
  }
  if (product.category === "pc-ynstore") {
    if (/ryzen/i.test(product.name)) return "AMD"
    if (/core|intel/i.test(product.name)) return "Intel"
  }
  return undefined
}

const cardLines = ["Windforce", "Ventus", "Hellhound", "Nitro", "Pulse", "Gaming Trio", "iGame", "TUF", "Dual"]

function lineOf(name: string) {
  return cardLines.find((line) => name.toLowerCase().includes(line.toLowerCase()))
}

function seriesOf(name: string) {
  if (/RTX\s*50/i.test(name)) return "RTX 50"
  if (/RTX\s*40/i.test(name)) return "RTX 40"
  if (/RTX\s*30/i.test(name)) return "RTX 30"
  if (/GTX/i.test(name)) return "GTX"
  if (/RX\s*90/i.test(name)) return "RX 9000"
  if (/RX\s*7/i.test(name)) return "RX 7000"
  if (/Core Ultra\s*9/i.test(name)) return "Core Ultra 9"
  if (/Core Ultra\s*7/i.test(name)) return "Core Ultra 7"
  if (/Core Ultra\s*5/i.test(name)) return "Core Ultra 5"
  if (/Core i9/i.test(name)) return "Core i9"
  if (/Core i7/i.test(name)) return "Core i7"
  if (/Core i5/i.test(name)) return "Core i5"
  if (/Core i3/i.test(name)) return "Core i3"
  if (/Ryzen\s*9/i.test(name)) return "Ryzen 9"
  if (/Ryzen\s*7/i.test(name)) return "Ryzen 7"
  if (/Ryzen\s*5/i.test(name)) return "Ryzen 5"
  if (/Ryzen\s*3/i.test(name)) return "Ryzen 3"
  return undefined
}

function normalizeForm(value: string) {
  if (/E-ATX/i.test(value)) return "E-ATX"
  if (/mATX|micro/i.test(value)) return "mATX"
  if (/ITX/i.test(value)) return "ITX"
  if (/\bATX\b/i.test(value)) return "ATX"
  return undefined
}

function numberOf(value: string | undefined) {
  const match = value?.match(/\d+/)
  return match ? Number(match[0]) : undefined
}
