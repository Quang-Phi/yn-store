import type { SampleProduct } from "@/data/catalog"
import { productFacts } from "@/lib/product-facts"
import { productAttrs, type ProductAttrs } from "@/lib/product-attrs"

export type PreparedProduct = {
  attrs: ProductAttrs
  text: string
  specs: string[]
  rawSpecs: string[]
}

export function prepareProduct(product: SampleProduct): PreparedProduct {
  const attrs = productAttrs(product)
  const facts = productFacts(product)
  const rawSpecs = facts.specs.map((item) => item.value)
  const specs = rawSpecs.map((value) => norm(value))
  const text = norm(
    [product.name, product.chips.join(" "), facts.brand, attrs.platform ?? "", attrs.series ?? "", attrs.line ?? "", specs.join(" ")].join(" "),
  )
  return { attrs, text, specs, rawSpecs }
}

export function cableKey(label: string) {
  const folded = label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
  if (!folded.includes("cap") || !folded.includes("usb")) return null
  if (/extender|noi dai/.test(folded)) return "usb-extender"
  const hasA = /usb-?\s*a|a\/c|a-c|a to c|a sang/.test(folded)
  const hasC = /type-?\s*c|usb-?\s*c|to c|sang c|a\/c|a-c/.test(folded)
  if (hasA && hasC) return "usb-ac"
  return null
}

export const cableLabel: Record<string, string> = {
  "usb-extender": "Cáp USB extender",
  "usb-ac": "Cáp USB-A sang C",
}

export function valueMatches(product: SampleProduct, field: string, label: string, prepared?: PreparedProduct) {
  const ready = prepared ?? prepareProduct(product)
  const key = cableKey(label)
  if (key && ready.rawSpecs.some((value) => cableKey(value) === key)) return true
  if (exactSpec(ready, label)) return true
  if (fieldHit(field, label, ready)) return true
  if (!textHas(ready.text, label)) return false
  return !longerTiOnly(ready.text, label)
}

function exactSpec(ready: PreparedProduct, label: string) {
  const raw = label.trim().toLowerCase()
  if (/^(có|không)$/.test(raw)) return ready.rawSpecs.some((value) => value.trim().toLowerCase() === raw)
  const token = norm(label)
  if (!/^\d+(?:[.,]\d+)?$/.test(token)) return false
  return ready.specs.some((value) => value.replace(/\s+/g, "") === token.replace(/\s+/g, ""))
}

function fieldHit(field: string, label: string, ready: PreparedProduct) {
  const { attrs, text } = ready
  if (field === "brand") {
    if (!attrs.brand || attrs.brand === "YN Store") return false
    return norm(attrs.brand) === norm(label)
  }
  if (field === "series" && attrs.series && tokenIn(norm(label), norm(attrs.series))) return true
  if (field === "line" && attrs.line && tokenIn(norm(label), norm(attrs.line))) return true
  if (field === "vram") {
    const gb = amountGb(attrs.vram)
    const span = unitSpan(label, "gb")
    if (gb != null && span) return gb >= span[0] && gb < span[1]
  }
  if (field === "capacity") {
    const gb = amountGb(attrs.capacity)
    const span = capacitySpan(label)
    if (gb != null && span) return gb >= span[0] && gb < span[1]
    const exact = singleAmountGb(label)
    if (gb != null && exact != null) return Math.abs(gb - exact) < 0.51
  }
  if (field === "socket" && attrs.socket) {
    const socket = attrs.socket.toLowerCase().replace(/[^a-z0-9]/g, "")
    const token = norm(label).replace(/[^a-z0-9]/g, "")
    if (socket.length >= 3 && token.includes(socket)) return true
  }
  if (field === "ram" && attrs.ramType && norm(label).includes(attrs.ramType.toLowerCase()) && !/ecc|r-?dimm|so-?dimm|laptop|sodimm/.test(norm(label))) return true
  if (field === "chipset" && attrs.chipset && chipsetHit(attrs.chipset, label)) return true
  if (field === "form" && attrs.form && formHit(attrs.form, label)) return true
  if (field === "refresh" && attrs.hz != null) {
    const span = unitSpan(label, "hz")
    if (span) return attrs.hz >= span[0] && attrs.hz < span[1]
    const exact = norm(label).match(/^(\d+(?:[.,]\d+)?)\s*hz$/)
    if (exact) return Number(exact[1].replace(",", ".")) === attrs.hz
  }
  if (field === "resolution" && attrs.resolution && resolutionHit(attrs.resolution, label)) return true
  if (field === "bus" && attrs.bus) {
    const left = mhzOf(attrs.bus)
    const right = mhzOf(label)
    if (left != null && right != null) return Math.abs(left - right) <= 80
  }
  if (field === "watt" && attrs.watts != null) {
    const span = unitSpan(label, "w")
    if (span) return attrs.watts >= span[0] && attrs.watts < span[1]
    const exact = norm(label).match(/(\d+)\s*w\b/)
    if (exact && norm(label).length < 16) return Number(exact[1]) === attrs.watts
  }
  if (field === "layout" && attrs.layout && layoutHit(attrs.layout, label)) return true
  if (field === "connection" && connectionHit(attrs.connection, label, text)) return true
  if (field === "panel" && attrs.panel && panelHit(attrs.panel, label)) return true
  return false
}

function panelHit(panel: string, label: string) {
  const value = norm(panel)
  const text = norm(label)
  if (value === "ips") return text === "ips"
  if (value === "cong") return text === "cong"
  return text === value
}

function layoutHit(layout: string, label: string) {
  const value = norm(layout)
  const text = norm(label)
  if (value === "75%" || value === "75") return text === "75%" || text === "75"
  if (value === "tkl") return /^(tkl|tenkeyless)( \((80%|tenkeyless)\))?$/.test(text)
  if (value.includes("full")) return /^(full[ -]?size|fullsize)( \(100%\))?$/.test(text)
  return text === value
}

function connectionHit(connection: string | undefined, label: string, text: string) {
  if (textHas(text, label)) return true
  if (!connection) return false
  const value = norm(connection)
  const token = norm(label)
  if (token.length > 28) return false
  if (value === "khong day") return /^(wireless|khong day|2\.4ghz|wireless 2\.4ghz|khong day 2\.4ghz)$/.test(token)
  if (value === "bluetooth") return /^bluetooth( \d(?:\.\d)?)?$/.test(token)
  if (value === "usb") return /^(usb|usb-a|usb-c|3\.5mm)$/.test(token)
  if (value === "co day") return /^(co day|wired|co day usb)$/.test(token)
  return false
}

function resolutionHit(resolution: string, label: string) {
  const text = norm(label)
  if (resolution === "Full HD") return /full hd|\bfhd\b|1920\s*x\s*1080/.test(text) && !/\b[245]k\b|2560|3440|3840|5120/.test(text)
  if (resolution === "2K") return (/\b2k\b|\bqhd\b|2560\s*x\s*1440/.test(text) && !/3440|3840|5120|\b4k\b|\b5k\b/.test(text))
  if (resolution === "4K") return (/\b4k\b|\buhd\b|3840\s*x\s*2160/.test(text) && !/5120|3440|1600/.test(text))
  if (resolution === "Ultrawide") return /ultrawide|3440\s*x\s*1440/.test(text)
  return false
}

function chipsetHit(chipset: string, label: string) {
  const value = chipset.toLowerCase()
  return norm(label)
    .split(/[^a-z0-9]+/)
    .some((token) => token === value || (value.startsWith(token) && /^[a-z]\d{3,4}$/.test(token)))
}

function formHit(form: string, label: string) {
  const text = norm(label)
  if (form === "E-ATX") return /e-?atx/.test(text)
  if (form === "mATX") return /matx|micro\s*atx|m-atx/.test(text)
  if (form === "ITX") return /\bitx\b/.test(text) && !/eatx|micro|matx/.test(text)
  if (form === "ATX") return /\batx\b/.test(text) && !/micro|e-?atx|matx|mini/.test(text)
  return false
}

function tokenIn(hay: string, needle: string) {
  if (!needle) return false
  let from = 0
  while (from < hay.length) {
    const index = hay.indexOf(needle, from)
    if (index < 0) return false
    const next = hay[index + needle.length]
    if (!next || /[^a-z0-9]/.test(next)) return true
    from = index + 1
  }
  return false
}

function longerTiOnly(text: string, label: string) {
  const token = norm(label)
  const model = token.match(/\b(?:rtx|rx|gtx)\s*\d{3,4}\b/)
  if (!model || /\bti\b|\bxt\b/.test(token)) return false
  const longer = `${model[0]} ti`
  if (!text.includes(longer)) return false
  return !textHas(text.replace(new RegExp(escapeRegExp(longer), "g"), " "), label)
}

function textHas(text: string, label: string) {
  const token = norm(label)
  if (token.length < 2) return false
  if (/^(co|khong|yes|no|true|false)$/.test(token) || /^\d+(?:[.,]\d+)?$/.test(token)) return false
  if (token.length <= 3) return bounded(text, token)
  if (bounded(text, token)) return true
  const glued = token.replace(/\s+/g, "")
  if (/^\d+(?:\.\d+)?(gb|tb|mhz|ghz|mm|hz|w)$/.test(glued)) return bounded(glueUnits(text), glued)
  return false
}

function bounded(hay: string, needle: string) {
  if (!needle) return false
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(needle)}(?:[^a-z0-9]|$)`)
  return pattern.test(hay)
}

function glueUnits(text: string) {
  return text.replace(/(\d)\s+(gb|tb|mhz|ghz|mm|hz|w)\b/g, "$1$2")
}

function unitSpan(label: string, unit: string): [number, number] | null {
  const text = norm(label).replace(/,/g, ".")
  const up = text.match(new RegExp(`tu\\s+([\\d.]+)\\s*${unit}\\s+tro len`))
  if (up) return [Number(up[1]), Number.POSITIVE_INFINITY]
  const between = text.match(new RegExp(`tu\\s+([\\d.]+)\\s*${unit}\\s+den duoi\\s+([\\d.]+)\\s*${unit}`))
  if (between) return [Number(between[1]), Number(between[2])]
  return null
}

function capacitySpan(label: string): [number, number] | null {
  const text = norm(label).replace(/,/g, ".")
  const up = text.match(/tu\s+([\d.]+)\s*(gb|tb)\s+tro len/)
  if (up) return [toGb(Number(up[1]), up[2]), Number.POSITIVE_INFINITY]
  const between = text.match(/tu\s+([\d.]+)\s*(gb|tb)\s+den duoi\s+([\d.]+)\s*(gb|tb)/)
  if (between) return [toGb(Number(between[1]), between[2]), toGb(Number(between[3]), between[4])]
  return null
}

function singleAmountGb(label: string) {
  const text = norm(label)
  if (/tu\s|den\s|tro len|duoi/.test(text)) return null
  if ((text.match(/gb|tb/g) ?? []).length !== 1) return null
  return amountGb(text)
}

function amountGb(value: string | undefined) {
  if (!value) return null
  const match = norm(value).match(/([\d.]+)\s*(gb|tb)/)
  if (!match) return null
  return toGb(Number(match[1]), match[2])
}

function toGb(value: number, unit: string) {
  return unit === "tb" ? value * 1024 : value
}

function mhzOf(value: string) {
  const text = norm(value).replace(/,/g, ".")
  const ghz = text.match(/([\d.]+)\s*ghz/)
  if (ghz) return Math.round(Number(ghz[1]) * 1000)
  const mhz = text.match(/(\d+)\s*mhz/)
  if (mhz) return Number(mhz[1])
  return null
}

function norm(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim()
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
