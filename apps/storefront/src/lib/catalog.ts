import { catalogProducts, sampleProducts, type SampleProduct } from "@/data/catalog"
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
  return catalogProducts.find((product) => product.handle === handle)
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

export function productsForListing(slug: string): SampleProduct[] {
  if (slug === "ssd-sata") {
    return productsInCategory("ssd").filter((product) => /sata/i.test(`${product.name} ${product.chips.join(" ")}`))
  }
  if (slug === "ssd-nvme") {
    return productsInCategory("ssd").filter((product) => /nvme/i.test(`${product.name} ${product.chips.join(" ")}`))
  }
  return productsInCategory(slug)
}

export function searchProducts(query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return sampleProducts.filter((product) => {
    const hay = fold(`${product.name} ${product.chips.join(" ")} ${product.category} ${product.useCase ?? ""}`)
    return words.every((word) => hay.includes(word))
  })
}

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
}
