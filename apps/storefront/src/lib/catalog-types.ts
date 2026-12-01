import seed from "@/data/catalog-types.json"

export type FilterValue = {
  id: string
  label: string
}

export type FilterAttribute = {
  id: string
  label: string
  field: string
  values: FilterValue[]
}

export type ProductType = {
  id: string
  label: string
  match: string[]
  filters: string[]
}

export type CatalogTypeFile = {
  attributes: FilterAttribute[]
  types: ProductType[]
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i
const fieldPattern = /^[a-zA-Z][a-zA-Z0-9]{0,24}$/

export const filterFields: FilterAttribute[] = [
  { id: "gia", label: "Khoảng giá", field: "price", values: [] },
  { id: "brand", label: "Hãng", field: "brand", values: [] },
  { id: "series", label: "Dòng", field: "series", values: [] },
  { id: "line", label: "Dòng sản phẩm", field: "line", values: [] },
  { id: "vram", label: "Bộ nhớ", field: "vram", values: [] },
  { id: "socket", label: "Socket", field: "socket", values: [] },
  { id: "cores", label: "Số nhân", field: "cores", values: [] },
  { id: "generation", label: "Thế hệ", field: "generation", values: [] },
  { id: "chipset", label: "Chipset", field: "chipset", values: [] },
  { id: "ram", label: "Loại RAM", field: "ram", values: [] },
  { id: "capacity", label: "Dung lượng", field: "capacity", values: [] },
  { id: "bus", label: "Bus", field: "bus", values: [] },
  { id: "kit", label: "Kit", field: "kit", values: [] },
  { id: "interface", label: "Giao tiếp", field: "interface", values: [] },
  { id: "drive", label: "Chuẩn ổ", field: "drive", values: [] },
  { id: "ssdGen", label: "Chuẩn", field: "ssdGen", values: [] },
  { id: "spin", label: "Vòng quay", field: "spin", values: [] },
  { id: "form", label: "Kích thước", field: "form", values: [] },
  { id: "caseFront", label: "Mặt trước", field: "caseFront", values: [] },
  { id: "screen", label: "Kích thước màn", field: "screen", values: [] },
  { id: "refresh", label: "Tần số quét", field: "refresh", values: [] },
  { id: "resolution", label: "Độ phân giải", field: "resolution", values: [] },
  { id: "panel", label: "Tấm nền", field: "panel", values: [] },
  { id: "watt", label: "Công suất", field: "watt", values: [] },
  { id: "grade", label: "Chuẩn nguồn", field: "grade", values: [] },
  { id: "modular", label: "Dây nguồn", field: "modular", values: [] },
  { id: "cooler", label: "Loại tản", field: "cooler", values: [] },
  { id: "coolSize", label: "Cỡ quạt", field: "coolSize", values: [] },
  { id: "layout", label: "Layout", field: "layout", values: [] },
  { id: "keyType", label: "Loại phím", field: "keyType", values: [] },
  { id: "switchType", label: "Switch", field: "switchType", values: [] },
  { id: "connection", label: "Kết nối", field: "connection", values: [] },
  { id: "pointer", label: "Dạng chuột", field: "pointer", values: [] },
  { id: "mount", label: "Kiểu gắn", field: "mount", values: [] },
  { id: "audio", label: "Cấu hình loa", field: "audio", values: [] },
  { id: "purpose", label: "Nhu cầu", field: "purpose", values: [] },
  { id: "platform", label: "Nền tảng", field: "platform", values: [] },
]

export function isSlug(value: string) {
  return slugPattern.test(value)
}

export function readCatalogTypes(): CatalogTypeFile {
  return sanitizeCatalogTypes(seed).file
}

export function attributeById(id: string) {
  return readCatalogTypes().attributes.find((item) => item.id === id)
}

export function sanitizeCatalogTypes(input: unknown): { file: CatalogTypeFile; dropped: number } {
  const raw = input && typeof input === "object" ? (input as { attributes?: unknown; types?: unknown }) : {}
  const rawAttrs = Array.isArray(raw.attributes) ? raw.attributes : []
  const attributes: FilterAttribute[] = []
  const seenAttr = new Set<string>()
  for (const item of rawAttrs) {
    const attr = cleanAttribute(item, seenAttr)
    if (!attr) continue
    seenAttr.add(attr.id)
    attributes.push(attr)
  }
  if (attributes.length === 0) {
    for (const field of filterFields) {
      attributes.push({ ...field, values: [] })
      seenAttr.add(field.id)
    }
  } else if (!seenAttr.has("gia")) {
    attributes.unshift({ id: "gia", label: "Khoảng giá", field: "price", values: [] })
    seenAttr.add("gia")
  }
  const known = seenAttr
  const seen = new Set<string>()
  const types: ProductType[] = []
  let dropped = 0
  const incoming = Array.isArray(raw.types) ? raw.types : []
  for (const item of incoming) {
    if (!item || typeof item !== "object") {
      dropped += 1
      continue
    }
    const row = item as { id?: unknown; label?: unknown; match?: unknown; filters?: unknown }
    const id = typeof row.id === "string" ? row.id.trim().toLowerCase() : ""
    if (!isSlug(id) || seen.has(id)) {
      dropped += 1
      continue
    }
    const match = [
      ...new Set(
        (Array.isArray(row.match) ? row.match : [])
          .filter((prefix): prefix is string => typeof prefix === "string")
          .map((prefix) => prefix.trim().toLowerCase())
          .filter((prefix) => isSlug(prefix)),
      ),
    ]
    if (match.length === 0) {
      dropped += 1
      continue
    }
    const filters = [
      ...new Set(
        (Array.isArray(row.filters) ? row.filters : []).filter((filterId): filterId is string => typeof filterId === "string" && known.has(filterId)),
      ),
    ]
    seen.add(id)
    types.push({ id, label: cleanLabel(row.label, id, 60), match, filters })
  }
  return { file: { attributes, types }, dropped }
}

export function filtersForSlug(slug: string | null) {
  if (!slug) return null
  const hits = readCatalogTypes().types.filter((type) => type.match.some((prefix) => slug === prefix || slug.startsWith(`${prefix}-`)))
  if (hits.length === 0) return null
  const ids: string[] = []
  for (const type of hits) {
    for (const id of type.filters) {
      if (!ids.includes(id)) ids.push(id)
    }
  }
  return ids
}

export function filtersForCategories(categories: string[]) {
  const ids: string[] = []
  let matched = false
  for (const slug of categories) {
    const found = filtersForSlug(slug)
    if (!found) continue
    matched = true
    for (const id of found) {
      if (!ids.includes(id)) ids.push(id)
    }
  }
  return matched ? ids : null
}

function cleanAttribute(item: unknown, seen: Set<string>): FilterAttribute | null {
  if (!item || typeof item !== "object") return null
  const row = item as { id?: unknown; label?: unknown; field?: unknown; values?: unknown }
  const id = typeof row.id === "string" ? row.id.trim() : ""
  if (!idPattern.test(id) || seen.has(id)) return null
  const rawField = typeof row.field === "string" ? row.field.trim() : ""
  const field = id === "gia" ? "price" : fieldPattern.test(rawField) && rawField !== "price" ? rawField : "text"
  return {
    id,
    label: cleanLabel(row.label, id === "gia" ? "Khoảng giá" : id, 80),
    field,
    values: id === "gia" ? [] : cleanValues(row.values),
  }
}

function cleanValues(input: unknown): FilterValue[] {
  if (!Array.isArray(input)) return []
  const values: FilterValue[] = []
  const seen = new Set<string>()
  for (const item of input) {
    if (!item || typeof item !== "object") continue
    const row = item as { id?: unknown; label?: unknown }
    const label = cleanLabel(row.label, "", 120).replace(/\|/g, "/")
    if (!label) continue
    let id = typeof row.id === "string" ? row.id.trim().toLowerCase() : ""
    if (!slugPattern.test(id) || seen.has(id)) id = uniqueValueId(label, seen)
    if (seen.has(id)) continue
    seen.add(id)
    values.push({ id, label })
  }
  return values
}

function uniqueValueId(label: string, seen: Set<string>) {
  const base = slugify(label)
  let id = base
  let n = 2
  while (seen.has(id)) {
    const suffix = `-${n}`
    id = `${base.slice(0, 40 - suffix.length)}${suffix}`
    n += 1
  }
  return id
}

function slugify(value: string) {
  const text = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
  return text || "gia-tri"
}

function cleanLabel(value: unknown, fallback: string, max: number) {
  if (typeof value !== "string") return fallback
  const text = value.replace(/\s+/g, " ").trim()
  return text ? text.slice(0, max) : fallback
}
