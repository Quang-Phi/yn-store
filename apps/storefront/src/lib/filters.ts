import type { SampleProduct } from "@/data/catalog"
import { danhMuc } from "@/data/danh-muc"
import { categoryName, productsForListing, searchProducts } from "@/lib/catalog"
import { readCatalogTypes, filtersForSlug, type FilterAttribute } from "@/lib/catalog-types"
import { cableKey, cableLabel, prepareProduct, valueMatches } from "@/lib/filter-match"
import { productAttrs, type ProductAttrs } from "@/lib/product-attrs"

export type ListingQuery = {
  nhom?: string
  loai?: string
  sort?: string
  search?: string
  brand?: string | string[]
  gia?: string | string[]
  spec?: string | string[]
  stock?: string
  sale?: string
  tu?: string
  den?: string
  page?: string
}

export type FacetOption = { value: string; label: string; count: number }
export type Facet = { id: string; label: string; options: FacetOption[] }
export type ListingGroup = { slug: string; title: string; count: number; param?: "nhom" | "loai" }

export const priceBuckets = [
  { id: "0-1", label: "Dưới 1 triệu", min: 0, max: 1_000_000 },
  { id: "1-3", label: "1 – 3 triệu", min: 1_000_000, max: 3_000_000 },
  { id: "3-5", label: "3 – 5 triệu", min: 3_000_000, max: 5_000_000 },
  { id: "5-10", label: "5 – 10 triệu", min: 5_000_000, max: 10_000_000 },
  { id: "10-20", label: "10 – 20 triệu", min: 10_000_000, max: 20_000_000 },
  { id: "20-40", label: "20 – 40 triệu", min: 20_000_000, max: 40_000_000 },
  { id: "40+", label: "Trên 40 triệu", min: 40_000_000, max: Number.POSITIVE_INFINITY },
] as const

const facetDefs: { id: string; label: string; get: (product: SampleProduct, attrs: ProductAttrs) => string | undefined }[] = [
  { id: "brand", label: "Hãng", get: (_product, attrs) => (attrs.brand !== "YN Store" ? attrs.brand : undefined) },
  { id: "platform", label: "Nền tảng", get: (_product, attrs) => attrs.platform },
  { id: "purpose", label: "Nhu cầu", get: (_product, attrs) => attrs.purpose },
  { id: "series", label: "Dòng", get: (_product, attrs) => attrs.series },
  { id: "line", label: "Dòng sản phẩm", get: (_product, attrs) => attrs.line },
  { id: "socket", label: "Socket", get: (_product, attrs) => attrs.socket },
  { id: "cores", label: "Số nhân", get: (_product, attrs) => attrs.cores },
  { id: "generation", label: "Thế hệ", get: (_product, attrs) => attrs.generation },
  { id: "chipset", label: "Chipset", get: (_product, attrs) => attrs.chipset },
  { id: "ram", label: "Loại RAM", get: (product, attrs) => (product.category === "ram" || product.category.startsWith("mainboard") ? attrs.ramType : undefined) },
  { id: "vram", label: "Bộ nhớ", get: (_product, attrs) => attrs.vram },
  { id: "capacity", label: "Dung lượng", get: (_product, attrs) => attrs.capacity },
  { id: "bus", label: "Bus", get: (_product, attrs) => attrs.bus },
  { id: "kit", label: "Kit", get: (_product, attrs) => attrs.kit },
  { id: "interface", label: "Giao tiếp", get: (_product, attrs) => attrs.interface },
  { id: "drive", label: "Chuẩn ổ", get: (_product, attrs) => attrs.drive },
  { id: "ssdGen", label: "Chuẩn", get: (_product, attrs) => attrs.ssdGen },
  { id: "spin", label: "Vòng quay", get: (_product, attrs) => attrs.spin },
  { id: "form", label: "Kích thước", get: (_product, attrs) => attrs.form },
  { id: "caseFront", label: "Mặt trước", get: (_product, attrs) => attrs.caseFront },
  { id: "screen", label: "Kích thước màn", get: (_product, attrs) => attrs.screen },
  { id: "refresh", label: "Tần số quét", get: (_product, attrs) => attrs.refresh },
  { id: "resolution", label: "Độ phân giải", get: (_product, attrs) => attrs.resolution },
  { id: "panel", label: "Tấm nền", get: (_product, attrs) => attrs.panel },
  { id: "watt", label: "Công suất", get: (_product, attrs) => (attrs.watts ? `${attrs.watts}W` : undefined) },
  { id: "grade", label: "Chuẩn nguồn", get: (_product, attrs) => attrs.psuGrade },
  { id: "modular", label: "Dây nguồn", get: (_product, attrs) => attrs.modular },
  { id: "cooler", label: "Loại tản", get: (_product, attrs) => attrs.cooler },
  { id: "coolSize", label: "Cỡ quạt", get: (_product, attrs) => attrs.coolSize },
  { id: "layout", label: "Layout", get: (_product, attrs) => attrs.layout },
  { id: "keyType", label: "Loại phím", get: (_product, attrs) => attrs.keyType },
  { id: "switchType", label: "Switch", get: (_product, attrs) => attrs.switchType },
  { id: "connection", label: "Kết nối", get: (_product, attrs) => attrs.connection },
  { id: "pointer", label: "Dạng chuột", get: (_product, attrs) => attrs.pointer },
  { id: "mount", label: "Kiểu gắn", get: (_product, attrs) => attrs.mount },
  { id: "audio", label: "Cấu hình loa", get: (_product, attrs) => attrs.audio },
]

export function asList(value: string | string[] | undefined) {
  if (!value) return []
  const raw = Array.isArray(value) ? value : [value]
  return raw.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean)
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function slugParam(value: string | undefined) {
  return value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? value : undefined
}

export function readListingQuery(input: Record<string, string | string[] | undefined>): ListingQuery {
  return {
    nhom: one(input.nhom),
    loai: slugParam(one(input.loai)),
    sort: one(input.sort),
    search: one(input.search),
    brand: input.brand,
    gia: input.gia,
    spec: input.spec,
    stock: one(input.stock),
    sale: one(input.sale),
    tu: moneyParam(one(input.tu)),
    den: moneyParam(one(input.den)),
    page: one(input.page),
  }
}

export const pageSize = 20

export function pageOf(query: ListingQuery) {
  const value = Number(query.page)
  return Number.isFinite(value) && value > 1 ? Math.floor(value) : 1
}

export function slicePage<T>(items: T[], page: number) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(page, 1), pages)
  const start = (current - 1) * pageSize
  return { items: items.slice(start, start + pageSize), page: current, pages }
}

export function listingHref(pathname: string, query: ListingQuery) {
  const params = new URLSearchParams()
  if (query.nhom) params.set("nhom", query.nhom)
  if (query.loai) params.set("loai", query.loai)
  if (query.search) params.set("search", query.search)
  if (query.sort && query.sort !== "featured") params.set("sort", query.sort)
  for (const value of asList(query.brand)) params.append("brand", value)
  for (const value of asList(query.gia)) params.append("gia", value)
  for (const value of asList(query.spec)) params.append("spec", value)
  if (query.stock === "1") params.set("stock", "1")
  if (query.sale === "1") params.set("sale", "1")
  if (query.tu) params.set("tu", query.tu)
  if (query.den) params.set("den", query.den)
  if (query.page && query.page !== "1") params.set("page", query.page)
  const text = params.toString()
  return text ? `${pathname}?${text}` : pathname
}

export function toggleValue(current: string | string[] | undefined, value: string) {
  const list = asList(current)
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function facetToken(id: string, value: string) {
  return `${id}|${value}`
}

export function isFacetOn(query: ListingQuery, id: string, value: string) {
  if (id === "brand") return asList(query.brand).includes(value)
  if (id === "gia") return asList(query.gia).includes(value)
  return asList(query.spec).includes(facetToken(id, value))
}

export function toggleFacet(query: ListingQuery, id: string, value: string): ListingQuery {
  if (id === "brand") return { ...query, brand: orUndefined(toggleValue(query.brand, value)) }
  if (id === "gia") return { ...query, gia: orUndefined(toggleValue(query.gia, value)) }
  return { ...query, spec: orUndefined(toggleValue(query.spec, facetToken(id, value))) }
}

export function clearFacets(query: ListingQuery): ListingQuery {
  return { ...query, brand: undefined, gia: undefined, spec: undefined, stock: undefined, sale: undefined, tu: undefined, den: undefined }
}

export function activeFilterCount(query: ListingQuery) {
  return (
    asList(query.brand).length +
    asList(query.gia).length +
    asList(query.spec).length +
    (query.stock === "1" ? 1 : 0) +
    (query.sale === "1" ? 1 : 0) +
    (query.tu ? 1 : 0) +
    (query.den ? 1 : 0)
  )
}

function orUndefined(values: string[]) {
  return values.length > 0 ? values : undefined
}

export function formatDong(value: number) {
  if (!Number.isFinite(value)) return ""
  if (value >= 1_000_000) {
    const rounded = Math.round((value / 1_000_000) * 10) / 10
    const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(".", ",")
    return `${text} triệu`
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)} nghìn`
  return `${Math.round(value)}đ`
}

export function buildFacets(products: SampleProduct[], allowed: string[] | null = null, showEmpty = false): Facet[] {
  const catalog = readCatalogTypes()
  const labelOf = (id: string, fallback: string) => catalog.attributes.find((item) => item.id === id)?.label ?? fallback
  const rich = allowed != null
  const ids = allowed ?? []
  const prepared = new Map(products.map((product) => [product.handle, prepareProduct(product)]))
  const facets: Facet[] = []

  for (const id of ids) {
    const attr = catalog.attributes.find((item) => item.id === id)
    if (id === "gia" || attr?.field === "price") {
      const options = adaptivePrices(products)
      if (options.length === 0 || (!rich && options.length < 2)) continue
      facets.push({ id: "gia", label: labelOf("gia", "Khoảng giá"), options })
      continue
    }
    if (!attr || attr.values.length === 0) continue
    const groups = new Map<string, { value: string; label: string; labels: string[] }>()
    for (const value of attr.values) {
      const key = cableKey(value.label)
      const groupKey = key ?? value.id
      const current = groups.get(groupKey)
      if (current) current.labels.push(value.label)
      else groups.set(groupKey, { value: value.id, label: key ? cableLabel[key] ?? value.label : value.label, labels: [value.label] })
    }
    const options = [...groups.values()].map((group) => ({
      value: group.value,
      label: group.label,
      count: products.filter((product) =>
        group.labels.some((label) => valueMatches(product, attr.field, label, prepared.get(product.handle))),
      ).length,
    }))
    const visible = showEmpty ? options : options.filter((option) => option.count > 0)
    if (visible.length === 0) continue
    visible.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "vi"))
    facets.push({ id, label: attr.label, options: visible })
  }
  return facets
}

function adaptivePrices(products: SampleProduct[]): FacetOption[] {
  const prices = products
    .map((product) => product.price)
    .filter((price): price is number => price != null && price > 0)
    .sort((a, b) => a - b)
  if (prices.length === 0) return []
  const min = prices[0]
  const max = prices[prices.length - 1]
  if (max - min < 1_000) {
    return [{ value: `${min}-${max + 1}`, label: formatDong(min), count: prices.length }]
  }
  const parts = Math.min(4, Math.max(2, Math.round(prices.length / 3)))
  const cuts = [min]
  for (let index = 1; index < parts; index += 1) {
    const sample = prices[Math.min(prices.length - 1, Math.floor((prices.length * index) / parts))]
    const edge = snapPrice(sample)
    if (edge > cuts[cuts.length - 1] && edge < max) cuts.push(edge)
  }
  cuts.push(max)
  const options: FacetOption[] = []
  for (let index = 0; index < cuts.length - 1; index += 1) {
    const lo = cuts[index]
    const hi = cuts[index + 1]
    const last = index === cuts.length - 2
    const count = prices.filter((price) => price >= lo && (last ? price <= hi : price < hi)).length
    if (count === 0) continue
    options.push({
      value: `${lo}-${last ? hi + 1 : hi}`,
      label: `Từ ${formatDong(lo)} - ${formatDong(hi)}`,
      count,
    })
  }
  return options
}

function snapPrice(value: number) {
  const million = value / 1_000_000
  if (million >= 20) return Math.round(million / 5) * 5 * 1_000_000
  if (million >= 5) return Math.round(million) * 1_000_000
  if (million >= 1) return (Math.round(million * 2) / 2) * 1_000_000
  return Math.round(value / 100_000) * 100_000
}

export function listingMeta(products: SampleProduct[]) {
  return {
    stock: products.filter((product) => product.price != null && product.stock > 0).length,
    sale: products.filter((product) => product.compareAt && product.price && product.compareAt > product.price).length,
  }
}

export function applyFilters(products: SampleProduct[], query: ListingQuery) {
  const brands = asList(query.brand)
  const prices = asList(query.gia)
  const grouped = new Map<string, string[]>()
  for (const token of asList(query.spec)) {
    const cut = token.indexOf("|")
    if (cut <= 0) continue
    const id = token.slice(0, cut)
    const value = token.slice(cut + 1)
    grouped.set(id, [...(grouped.get(id) ?? []), value])
  }

  const catalog = readCatalogTypes()
  return products.filter((product) => {
    const attrs = productAttrs(product)
    const ready = prepareProduct(product)
    if (query.stock === "1" && (product.price == null || product.stock <= 0)) return false
    if (query.sale === "1" && !(product.compareAt && product.price && product.compareAt > product.price)) return false
    if (brands.length > 0 && !brands.includes(attrs.brand)) return false
    if (prices.length > 0 && !prices.some((token) => matchesPriceToken(product.price, token))) return false
    const tu = moneyBound(query.tu)
    const den = moneyBound(query.den)
    if ((tu != null || den != null) && product.price == null) return false
    if (tu != null && product.price! < tu) return false
    if (den != null && product.price! > den) return false
    for (const [id, tokens] of grouped) {
      const attr = catalog.attributes.find((item) => item.id === id)
      if (attr && attr.values.length > 0) {
        if (!tokens.some((token) => listedValueMatches(product, attr, token, ready))) return false
        continue
      }
      const current = facetDefs.find((def) => def.id === id)?.get(product, attrs)
      if (!current || !tokens.includes(current)) return false
    }
    return true
  })
}

function listedValueMatches(product: SampleProduct, attr: FilterAttribute, token: string, ready: ReturnType<typeof prepareProduct>) {
  const value = attr.values.find((item) => item.id === token || item.label === token)
  const label = value?.label ?? token
  const key = cableKey(label)
  if (!key) return valueMatches(product, attr.field, label, ready)
  const labels = attr.values.map((item) => item.label).filter((item) => cableKey(item) === key)
  return labels.some((item) => valueMatches(product, attr.field, item, ready))
}

function inBucket(price: number | null, min: number, max: number) {
  return price != null && price >= min && price < max
}

function moneyBound(value: string | undefined) {
  if (!value || !/^\d+$/.test(value)) return null
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000_000) return null
  return amount
}

function moneyParam(value: string | undefined) {
  const amount = moneyBound(value)
  return amount == null ? undefined : String(amount)
}

function matchesPriceToken(price: number | null, token: string) {
  const bucket = priceBuckets.find((item) => item.id === token)
  if (bucket) return inBucket(price, bucket.min, bucket.max)
  const cut = token.indexOf("-")
  if (cut <= 0) return false
  const lo = Number(token.slice(0, cut))
  const hi = Number(token.slice(cut + 1))
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi < 1000) return false
  return price != null && price >= lo && price < hi
}

export function listingGroups(slug: string, products: SampleProduct[], current?: string): ListingGroup[] {
  return danhMuc
    .filter((entry) => entry.category === slug)
    .map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      count: products.filter((product) => matchesNhom(product, entry.slug)).length,
    }))
    .filter((entry) => entry.count > 0 || entry.slug === current)
}

function filtersForResult(products: SampleProduct[]) {
  const categories = [...new Set(products.map((product) => product.category))]
  if (categories.length === 0) return ["gia"]
  const sets = categories.map((category) => filtersForSlug(category) ?? [])
  const shared = sets.slice(1).reduce((ids, next) => ids.filter((id) => next.includes(id)), sets[0] ?? [])
  const ids = categories.length === 1 ? sets[0] ?? [] : shared
  return ids.includes("gia") ? ids : ["gia", ...ids]
}

function searchCategoryGroups(products: SampleProduct[]): ListingGroup[] {
  const counts = new Map<string, number>()
  for (const product of products) counts.set(product.category, (counts.get(product.category) ?? 0) + 1)
  if (counts.size < 2) return []
  return [...counts.entries()]
    .map(([slug, count]) => ({ slug, title: categoryName(slug), count, param: "loai" as const }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, "vi"))
}

export function listProducts(slug: string | null, query: ListingQuery) {
  const found = slug ? productsForListing(slug) : searchProducts(query.search ?? "")
  const picked = !slug && query.loai ? found.filter((product) => product.category === query.loai) : found
  const scoped = picked.length > 0 ? picked : found
  const grouped = query.nhom ? scoped.filter((product) => matchesNhom(product, query.nhom!)) : scoped
  const base = grouped.length > 0 ? grouped : scoped
  return {
    total: grouped.length,
    matched: found.length,
    pool: base.length,
    products: applyFilters(grouped, query),
    facets: buildFacets(base, slug ? filtersForSlug(slug) : filtersForResult(base), false),
    groups: slug ? listingGroups(slug, found, query.nhom) : searchCategoryGroups(found),
    meta: listingMeta(base),
  }
}

export function matchesNhom(product: SampleProduct, slug: string) {
  const attrs = productAttrs(product)
  const name = product.name
  const text = `${name} ${product.chips.join(" ")}`.toLowerCase()

  if (slug === "pc-gaming" || slug.startsWith("pc-gaming-")) {
    if (product.useCase !== "gaming") return false
  } else if (slug === "pc-van-phong" || slug.startsWith("pc-van-phong-")) {
    if (product.useCase !== "office") return false
  } else if (slug === "pc-do-hoa" || slug.startsWith("pc-do-hoa-")) {
    if (product.useCase !== "creator") return false
  }

  const band = millionBand(slug)
  if (band && (product.price == null || product.price < band[0] || product.price >= band[1])) return false

  const socket = slug.match(/socket-(am\d|1700|1200|1851)/i)
  if (socket) {
    const token = socket[1].toUpperCase()
    if (!(attrs.socket ?? "").includes(token) && !name.toUpperCase().includes(token)) return false
  }

  if (slug.includes("core-ultra-9") && !/core ultra\s*9/i.test(name)) return false
  if (slug.includes("core-ultra-7") && !/core ultra\s*7/i.test(name)) return false
  if (slug.includes("core-ultra-5") && !/core ultra\s*5/i.test(name)) return false
  if (slug.includes("core-i9") && !/core i9/i.test(name)) return false
  if (slug.includes("core-i7") && !/core i7/i.test(name)) return false
  if (slug.includes("core-i5") && !/core i5/i.test(name)) return false
  if (slug.includes("core-i3") && !/core i3/i.test(name)) return false
  const ryzen = slug.match(/ryzen-([3579])(?:-|$)/i)
  if (ryzen && !new RegExp(`ryzen\\s*${ryzen[1]}`, "i").test(name)) return false
  if (slug.includes("14th-gen") && !/14\d{3}/.test(name)) return false
  if (slug.includes("13th-gen") && !/13\d{3}/.test(name)) return false
  if (slug.includes("12th-gen") && !/12\d{3}/.test(name)) return false
  if (slug.includes("4th-gen") && !/5600/.test(name)) return false
  if (slug.includes("5th-gen") && !/7500|7600|7700|7800/.test(name)) return false

  if (slug === "ram-ddr4" && attrs.ramType !== "DDR4") return false
  if (slug === "ram-ddr5" && attrs.ramType !== "DDR5") return false
  const capacity = slug.match(/^(?:ram|ssd|hdd)-(\d+)(gb|tb)$/i)
  if (capacity && attrs.capacity !== `${capacity[1]}${capacity[2].toUpperCase()}`) return false

  if (slug.includes("rtx-5000") && !/rtx\s*50/i.test(name)) return false
  if (slug.includes("rtx-4000") && !/rtx\s*40/i.test(name)) return false
  if (slug.includes("rtx-3000") && !/rtx\s*30/i.test(name)) return false
  if (slug.includes("rtx-2000") && !/rtx\s*20/i.test(name)) return false
  if (slug.endsWith("-gtx") && !/gtx/i.test(name)) return false
  if (slug.includes("rx-9000") && !/rx\s*90/i.test(name)) return false
  if (slug.includes("rx-7000") && !/rx\s*7/i.test(name)) return false
  if (slug.includes("rx-6000") && !/rx\s*6/i.test(name)) return false
  if (slug.includes("rx-5000") && !/rx\s*5\d{3}/i.test(name)) return false
  if (slug.includes("rx-500-series") && !/rx\s*5\d{2}\b/i.test(name)) return false

  if (slug.startsWith("nguon-")) {
    if (attrs.watts == null) return false
    if (slug.includes("nho-hon-500") && attrs.watts >= 500) return false
    if (slug.includes("lon-hon-1000") && attrs.watts <= 1000) return false
    const watts = slug.match(/(\d+)w-(\d+)w/)
    if (watts && (attrs.watts < Number(watts[1]) || attrs.watts > Number(watts[2]))) return false
  }

  if (slug.includes("nano-itx") && attrs.form !== "ITX") return false
  if (slug.includes("micro-atx") && attrs.form !== "mATX") return false
  if (slug.includes("e-atx") && attrs.form !== "E-ATX") return false
  if (/pc-case-atx$/.test(slug) && attrs.form !== "ATX") return false

  if (slug.includes("full-hd") && attrs.resolution !== "Full HD") return false
  if (slug.includes("man-hinh-2k") && attrs.resolution !== "2K") return false
  if (slug.includes("man-hinh-4k") && attrs.resolution !== "4K") return false
  if (slug.includes("ultrawide") && !/ultrawide/i.test(text)) return false
  if (slug.includes("duoi-100hz") && (attrs.hz == null || attrs.hz >= 100)) return false
  if (slug.includes("100-144hz") && (attrs.hz == null || attrs.hz < 100 || attrs.hz > 144)) return false
  if (slug.includes("144hz-165hz") && (attrs.hz == null || attrs.hz < 144 || attrs.hz > 165)) return false
  if (slug.includes("165hz-240hz") && (attrs.hz == null || attrs.hz <= 165 || attrs.hz > 240)) return false
  if (slug.includes("tren-240hz") && (attrs.hz == null || attrs.hz <= 240)) return false
  if (slug.includes("duoi-22-inch") && (attrs.inch == null || attrs.inch >= 22)) return false
  if (slug.includes("22-23-inch") && (attrs.inch == null || attrs.inch < 22 || attrs.inch >= 24)) return false
  if (slug.includes("23-24-inch") && (attrs.inch == null || attrs.inch < 23 || attrs.inch >= 25)) return false
  if (slug.includes("24-25-inch") && (attrs.inch == null || attrs.inch < 24 || attrs.inch >= 26)) return false
  if (slug.includes("25-26-inch") && (attrs.inch == null || attrs.inch < 25 || attrs.inch >= 27)) return false
  if (slug.includes("26-27-inch") && (attrs.inch == null || attrs.inch < 26 || attrs.inch > 27)) return false
  if (slug.includes("27-32-inch") && (attrs.inch == null || attrs.inch <= 27 || attrs.inch > 32)) return false
  if (slug.includes("tren-32-inch") && (attrs.inch == null || attrs.inch <= 32)) return false
  if (slug === "man-hinh-gaming" && (attrs.hz == null || attrs.hz < 144)) return false
  if (slug === "man-hinh-van-phong" && !/văn phòng/i.test(name) && !(attrs.hz != null && attrs.hz <= 75)) return false
  if (slug === "man-hinh-do-hoa" && attrs.resolution !== "2K" && attrs.resolution !== "4K") return false

  if (slug === "chuot-gaming" && !/gaming/i.test(text)) return false
  if (slug === "chuot-van-phong" && !/văn phòng/i.test(text)) return false
  if (slug.includes("chuot-wireless") && !/wireless|không dây/i.test(text)) return false
  if (slug.includes("chuot-bluetooth") && !/bluetooth/i.test(text)) return false
  if (slug === "ban-phim-co" && !/cơ/i.test(text)) return false
  if (slug.includes("ban-phim-bluetooth") && !/bluetooth/i.test(text)) return false
  if (slug.includes("ban-phim-wireless") && !/wireless|không dây/i.test(text)) return false
  if (slug.includes("hotswap") && !/hotswap/i.test(text)) return false
  if (slug.includes("75-percent") && !/75%/.test(text)) return false
  if (slug.includes("full-size") && !/full size/i.test(text)) return false
  if (slug.includes("tenkeyless") && !/tkl/i.test(text)) return false
  if (slug.includes("khong-day") && !/wireless|không dây|2\.4g/i.test(text)) return false

  return true
}

function millionBand(slug: string): [number, number] | null {
  const under = slug.match(/duoi-(\d+)-trieu/)
  if (under) return [0, Number(under[1]) * 1_000_000]
  const over = slug.match(/lon-hon-(\d+)-trieu/)
  if (over) return [Number(over[1]) * 1_000_000, Number.POSITIVE_INFINITY]
  const range = slug.match(/(\d+)-(\d+)-trieu/)
  if (range) return [Number(range[1]) * 1_000_000, Number(range[2]) * 1_000_000]
  return null
}
