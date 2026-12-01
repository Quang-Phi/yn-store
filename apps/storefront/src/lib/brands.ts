import { sampleProducts, type SampleProduct } from "@/data/catalog"
import { productFacts } from "@/lib/product-facts"

export function brandSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function brandOf(product: SampleProduct) {
  return productFacts(product).brand
}

export function listBrands() {
  const counts = new Map<string, { name: string; count: number }>()
  for (const product of sampleProducts) {
    if (product.hidden) continue
    const name = brandOf(product)
    const slug = brandSlug(name)
    const current = counts.get(slug)
    if (current) current.count += 1
    else counts.set(slug, { name, count: 1 })
  }
  return [...counts.entries()]
    .map(([slug, item]) => ({ slug, ...item }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"))
}

export function productsForBrand(slug: string) {
  return sampleProducts.filter((product) => !product.hidden && brandSlug(brandOf(product)) === slug)
}
