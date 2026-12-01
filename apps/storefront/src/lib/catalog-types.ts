import seed from "@/data/catalog-types.json"

export type FilterAttribute = {
  id: string
  label: string
  field: string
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

export const filterFields: FilterAttribute[] = [
  { id: "gia", label: "Khoảng giá", field: "price" },
  { id: "brand", label: "Hãng", field: "brand" },
  { id: "series", label: "Dòng", field: "series" },
  { id: "line", label: "Dòng sản phẩm", field: "line" },
  { id: "vram", label: "Bộ nhớ", field: "vram" },
  { id: "socket", label: "Socket", field: "socket" },
  { id: "cores", label: "Số nhân", field: "cores" },
  { id: "generation", label: "Thế hệ", field: "generation" },
  { id: "chipset", label: "Chipset", field: "chipset" },
  { id: "ram", label: "Loại RAM", field: "ram" },
  { id: "capacity", label: "Dung lượng", field: "capacity" },
  { id: "bus", label: "Bus", field: "bus" },
  { id: "kit", label: "Kit", field: "kit" },
  { id: "interface", label: "Giao tiếp", field: "interface" },
  { id: "drive", label: "Chuẩn ổ", field: "drive" },
  { id: "ssdGen", label: "Chuẩn", field: "ssdGen" },
  { id: "spin", label: "Vòng quay", field: "spin" },
  { id: "form", label: "Kích thước", field: "form" },
  { id: "caseFront", label: "Mặt trước", field: "caseFront" },
  { id: "screen", label: "Kích thước màn", field: "screen" },
  { id: "refresh", label: "Tần số quét", field: "refresh" },
  { id: "resolution", label: "Độ phân giải", field: "resolution" },
  { id: "panel", label: "Tấm nền", field: "panel" },
  { id: "watt", label: "Công suất", field: "watt" },
  { id: "grade", label: "Chuẩn nguồn", field: "grade" },
  { id: "modular", label: "Dây nguồn", field: "modular" },
  { id: "cooler", label: "Loại tản", field: "cooler" },
  { id: "coolSize", label: "Cỡ quạt", field: "coolSize" },
  { id: "layout", label: "Layout", field: "layout" },
  { id: "keyType", label: "Loại phím", field: "keyType" },
  { id: "switchType", label: "Switch", field: "switchType" },
  { id: "connection", label: "Kết nối", field: "connection" },
  { id: "pointer", label: "Dạng chuột", field: "pointer" },
  { id: "mount", label: "Kiểu gắn", field: "mount" },
  { id: "audio", label: "Cấu hình loa", field: "audio" },
  { id: "purpose", label: "Nhu cầu", field: "purpose" },
  { id: "platform", label: "Nền tảng", field: "platform" },
]

export function isSlug(value: string) {
  return slugPattern.test(value)
}

export function readCatalogTypes(): CatalogTypeFile {
  return sanitizeCatalogTypes(seed).file
}

export function sanitizeCatalogTypes(input: unknown): { file: CatalogTypeFile; dropped: number } {
  const raw = input && typeof input === "object" ? (input as { attributes?: unknown; types?: unknown }) : {}
  const rawAttrs = Array.isArray(raw.attributes) ? raw.attributes : []
  const attributes = filterFields.map((field) => {
    const found = rawAttrs.find((item) => item && typeof item === "object" && (item as { id?: unknown }).id === field.id) as
      | { label?: unknown }
      | undefined
    return { id: field.id, label: cleanLabel(found?.label, field.label, 40), field: field.field }
  })
  const known = new Set(attributes.map((item) => item.id))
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

function cleanLabel(value: unknown, fallback: string, max: number) {
  if (typeof value !== "string") return fallback
  const text = value.replace(/\s+/g, " ").trim()
  return text ? text.slice(0, max) : fallback
}
