import { sampleProducts, type SampleProduct } from "@/data/catalog"
import { mainMenu, type MenuNode } from "@/data/menu"

export function findMenuNode(
  href: string,
  nodes: MenuNode[] = mainMenu,
): MenuNode | undefined {
  for (const node of nodes) {
    if (node.href === href) return node
    const nested = node.children && findMenuNode(href, node.children)
    if (nested) return nested
  }
}

/** Nhóm không có một mục menu riêng, nhưng trang danh mục vẫn cần tên và sản phẩm con. */
const categoryGroups: Record<string, { label: string; slugs: string[] }> = {
  cpu: { label: "CPU", slugs: ["cpu-intel", "cpu-amd"] },
}

export function categoryName(slug: string) {
  return (
    categoryGroups[slug]?.label ??
    findMenuNode(`/categories/${slug}`)?.label ??
    slug.replaceAll("-", " ")
  )
}

function collectCategorySlugs(node: MenuNode | undefined, acc: Set<string>) {
  if (!node) return
  if (node.href.startsWith("/categories/")) {
    acc.add(node.href.slice("/categories/".length))
  }
  node.children?.forEach((child) => collectCategorySlugs(child, acc))
}

export function productsInCategory(slug: string): SampleProduct[] {
  const slugs = new Set<string>([slug])
  const group = categoryGroups[slug]
  if (group) {
    for (const child of group.slugs) {
      slugs.add(child)
      collectCategorySlugs(findMenuNode(`/categories/${child}`), slugs)
    }
  }
  collectCategorySlugs(findMenuNode(`/categories/${slug}`), slugs)
  return sampleProducts.filter((product) => slugs.has(product.category))
}

export function findProduct(handle: string) {
  return sampleProducts.find((product) => product.handle === handle)
}

export function relatedProducts(handle: string, category: string, limit = 4) {
  return sampleProducts
    .filter((product) => product.category === category && product.handle !== handle)
    .slice(0, limit)
}

export function sortProducts<T extends { name: string; price: number | null }>(
  products: T[],
  sort: string,
) {
  const next = [...products]
  if (sort === "price-asc") {
    next.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER))
  } else if (sort === "price-desc") {
    next.sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
  } else if (sort === "name") {
    next.sort((a, b) => a.name.localeCompare(b.name, "vi"))
  }
  return next
}

export function searchProducts(query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return sampleProducts.filter((product) =>
    product.name.toLowerCase().includes(needle),
  )
}
