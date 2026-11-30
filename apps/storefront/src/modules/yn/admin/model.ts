import { catalogProducts, galleryFor, type SampleProduct } from "@/data/catalog"
import { categoryName } from "@/lib/catalog"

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

export function categoryOptions() {
  const seen = new Set<string>()
  return catalogProducts.flatMap((product) => {
    if (seen.has(product.category)) return []
    seen.add(product.category)
    return [{ slug: product.category, label: categoryName(product.category) }]
  })
}
