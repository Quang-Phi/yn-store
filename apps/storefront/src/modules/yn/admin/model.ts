import { catalogProducts, galleryFor, type SampleProduct } from "@/data/catalog"
import { categoryName } from "@/lib/catalog"
import type { ProductDetails } from "@/lib/catalog-ops"
import { filtersForSlug, readCatalogTypes } from "@/lib/catalog-types"
import { productFacts } from "@/lib/product-facts"

export type AdminProduct = {
  handle: string
  name: string
  price: number | null
  compareAt?: number
  category: string
  categoryLabel: string
  chips: string[]
  stock: number
  image: string
  images: string[]
  hidden: boolean
  custom: boolean
  sku: string
}

export function toAdminProduct(product: SampleProduct): AdminProduct {
  return {
    handle: product.handle,
    name: product.name,
    price: product.price,
    compareAt: product.compareAt,
    category: product.category,
    categoryLabel: categoryName(product.category),
    chips: product.chips,
    stock: product.stock,
    image: product.image,
    images: galleryFor(product),
    hidden: product.hidden === true,
    custom: product.custom === true,
    sku: `YN-${product.handle.toUpperCase()}`,
  }
}

export function adminProducts() {
  return catalogProducts.map(toAdminProduct)
}

export function chipChoices(products = catalogProducts) {
  const map = new Map<string, Set<string>>()
  for (const product of products) {
    const values = map.get(product.category) ?? new Set<string>()
    for (const chip of product.chips) {
      const label = chip.trim()
      if (label) values.add(label)
    }
    map.set(product.category, values)
  }
  return [...map.entries()].map(([category, values]) => ({
    category,
    values: [...values].sort((a, b) => a.localeCompare(b, "vi")),
  }))
}

export function categoryOptions() {
  const seen = new Set<string>()
  return catalogProducts.flatMap((product) => {
    if (seen.has(product.category)) return []
    seen.add(product.category)
    return [{ slug: product.category, label: categoryName(product.category) }]
  })
}

export type EditorAttribute = { id: string; label: string; values: string[] }

export type EditorType = {
  slug: string
  label: string
  typeLabel: string
  attributes: EditorAttribute[]
}

export function editorTypes(categories = categoryOptions()): EditorType[] {
  const catalog = readCatalogTypes()
  return categories.map((category) => {
    const ids = (filtersForSlug(category.slug) ?? []).filter((id) => id !== "gia")
    const match = catalog.types.find((type) => type.match.some((prefix) => category.slug === prefix || category.slug.startsWith(`${prefix}-`)))
    return {
      slug: category.slug,
      label: category.label,
      typeLabel: match?.label ?? category.label,
      attributes: ids.flatMap((id) => {
        const attr = catalog.attributes.find((item) => item.id === id)
        if (!attr) return []
        return [{ id: attr.id, label: attr.label, values: attr.values.map((value) => value.label) }]
      }),
    }
  })
}

export function suggestedDetails(product: SampleProduct | null): ProductDetails {
  if (!product) {
    return {
      brand: "",
      warranty: "",
      sku: "",
      summary: "",
      specs: [],
      story: [
        { title: "Giới thiệu", body: "" },
        { title: "Điểm cần xem trước khi mua", body: "" },
        { title: "Bảo hành và nhận hàng", body: "" },
      ],
      promises: ["", "", ""],
    }
  }
  const facts = productFacts(product)
  return {
    brand: product.details?.brand || (facts.brand === "YN Store" ? "" : facts.brand),
    warranty: product.details?.warranty || facts.warranty,
    sku: product.details?.sku || facts.sku,
    summary: product.details?.summary || facts.summary,
    specs: product.details?.specs?.length
      ? product.details.specs
      : facts.specs.map((fact, index) => ({ id: `hien-${index}`, label: fact.label, value: fact.value })),
    story: product.details?.story?.length ? product.details.story : facts.story,
    promises: product.details?.promises?.length ? product.details.promises : facts.promises,
  }
}
