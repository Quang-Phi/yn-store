import type { SampleProduct } from "@/data/catalog"
import { danhMuc } from "@/data/danh-muc"
import { productsForListing, searchProducts } from "@/lib/catalog"
import { productAttrs, type ProductAttrs } from "@/lib/product-attrs"

export type ListingQuery = {
  nhom?: string
  sort?: string
  search?: string
  brand?: string | string[]
  gia?: string | string[]
  spec?: string | string[]
  stock?: string
  sale?: string
  page?: string
}

export type FacetOption = { value: string; label: string; count: number }
export type Facet = { id: string; label: string; options: FacetOption[] }
export type ListingGroup = { slug: string; title: string; count: number }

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
  { id: "brand", label: "Hãng", get: (_product, attrs) => attrs.brand },
  { id: "platform", label: "Nền tảng", get: (_product, attrs) => attrs.platform },
  { id: "purpose", label: "Nhu cầu", get: (_product, attrs) => attrs.purpose },
  { id: "series", label: "Dòng", get: (_product, attrs) => attrs.series },
  { id: "socket", label: "Socket", get: (_product, attrs) => attrs.socket },
  { id: "ram", label: "Loại RAM", get: (product, attrs) => (product.category === "ram" || product.category.startsWith("mainboard") ? attrs.ramType : undefined) },
  { id: "vram", label: "VRAM", get: (_product, attrs) => attrs.vram },
  { id: "capacity", label: "Dung lượng", get: (_product, attrs) => attrs.capacity },
  { id: "bus", label: "Bus", get: (_product, attrs) => attrs.bus },
  { id: "interface", label: "Giao tiếp", get: (_product, attrs) => attrs.interface },
  { id: "form", label: "Kích thước", get: (_product, attrs) => attrs.form },
  { id: "screen", label: "Kích thước màn", get: (_product, attrs) => attrs.screen },
  { id: "refresh", label: "Tần số quét", get: (_product, attrs) => attrs.refresh },
  { id: "resolution", label: "Độ phân giải", get: (_product, attrs) => attrs.resolution },
  { id: "panel", label: "Tấm nền", get: (_product, attrs) => attrs.panel },
  { id: "watt", label: "Công suất", get: (_product, attrs) => (attrs.watts ? `${attrs.watts}W` : undefined) },
  { id: "grade", label: "Chuẩn nguồn", get: (_product, attrs) => attrs.psuGrade },
  { id: "cooler", label: "Loại tản", get: (_product, attrs) => attrs.cooler },
  { id: "coolSize", label: "Cỡ tản / quạt", get: (_product, attrs) => attrs.coolSize },
  { id: "layout", label: "Layout", get: (_product, attrs) => attrs.layout },
  { id: "connection", label: "Kết nối", get: (_product, attrs) => attrs.connection },
]

export function asList(value: string | string[] | undefined) {
  if (!value) return []
  const raw = Array.isArray(value) ? value : [value]
  return raw.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean)
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function readListingQuery(input: Record<string, string | string[] | undefined>): ListingQuery {
  return {
    nhom: one(input.nhom),
    sort: one(input.sort),
    search: one(input.search),
    brand: input.brand,
    gia: input.gia,
    spec: input.spec,
    stock: one(input.stock),
    sale: one(input.sale),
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
  if (query.search) params.set("search", query.search)
  if (query.sort && query.sort !== "featured") params.set("sort", query.sort)
  for (const value of asList(query.brand)) params.append("brand", value)
  for (const value of asList(query.gia)) params.append("gia", value)
  for (const value of asList(query.spec)) params.append("spec", value)
  if (query.stock === "1") params.set("stock", "1")
  if (query.sale === "1") params.set("sale", "1")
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
  return { ...query, brand: undefined, gia: undefined, spec: undefined, stock: undefined, sale: undefined }
}

export function activeFilterCount(query: ListingQuery) {
  return (
    asList(query.brand).length +
    asList(query.gia).length +
    asList(query.spec).length +
    (query.stock === "1" ? 1 : 0) +
    (query.sale === "1" ? 1 : 0)
  )
}

function orUndefined(values: string[]) {
  return values.length > 0 ? values : undefined
}

export function buildFacets(products: SampleProduct[]): Facet[] {
  const facets: Facet[] = []
  const priceOptions = priceBuckets
    .map((bucket) => ({
      value: bucket.id,
      label: bucket.label,
      count: products.filter((product) => inBucket(product.price, bucket.min, bucket.max)).length,
    }))
    .filter((option) => option.count > 0)
  if (priceOptions.length > 1) facets.push({ id: "gia", label: "Khoảng giá", options: priceOptions })

  for (const def of facetDefs) {
    const counts = new Map<string, number>()
    for (const product of products) {
      const value = def.get(product, productAttrs(product))
      if (!value) continue
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }
    if (counts.size < 2) continue
    facets.push({
      id: def.id,
      label: def.label,
      options: [...counts.entries()]
        .map(([value, count]) => ({ value, label: value, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "vi")),
    })
  }
  return facets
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

  return products.filter((product) => {
    const attrs = productAttrs(product)
    if (query.stock === "1" && (product.price == null || product.stock <= 0)) return false
    if (query.sale === "1" && !(product.compareAt && product.price && product.compareAt > product.price)) return false
    if (brands.length > 0 && !brands.includes(attrs.brand)) return false
    if (prices.length > 0) {
      const bucket = priceBuckets.find((item) => inBucket(product.price, item.min, item.max))
      if (!bucket || !prices.includes(bucket.id)) return false
    }
    for (const [id, values] of grouped) {
      const current = facetDefs.find((def) => def.id === id)?.get(product, attrs)
      if (!current || !values.includes(current)) return false
    }
    return true
  })
}

function inBucket(price: number | null, min: number, max: number) {
  return price != null && price >= min && price < max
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

export function listProducts(slug: string | null, query: ListingQuery) {
  const found = slug ? productsForListing(slug) : searchProducts(query.search ?? "")
  const grouped = query.nhom ? found.filter((product) => matchesNhom(product, query.nhom!)) : found
  const base = grouped.length > 0 ? grouped : found
  return {
    total: grouped.length,
    pool: base.length,
    products: applyFilters(grouped, query),
    facets: buildFacets(base),
    groups: slug ? listingGroups(slug, found, query.nhom) : [],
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
