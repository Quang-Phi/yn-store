import { cmsPages } from "@/data/catalog"
import { danhMuc } from "@/data/danh-muc"
import { mainMenu, type MenuNode } from "@/data/menu"

export type MenuDestination = { href: string; label: string; group: string }

export function menuDestinations(extra: { href: string; label: string }[] = []): MenuDestination[] {
  const items: MenuDestination[] = []
  const seen = new Set<string>()

  function add(href: string, label: string, group: string) {
    if (!href || seen.has(href)) return
    seen.add(href)
    items.push({ href, label, group })
  }

  function walk(nodes: MenuNode[], group: string) {
    for (const node of nodes) {
      add(node.href, node.label, group)
      if (node.children?.length) walk(node.children, node.label)
    }
  }

  add("/", "Trang chủ", "Cửa hàng")
  add("/pc-builder", "Xây dựng cấu hình PC", "Cửa hàng")
  add("/so-sanh", "So sánh sản phẩm", "Cửa hàng")
  add("/tra-cuu-don", "Tra cứu đơn hàng", "Cửa hàng")
  walk(mainMenu, "Thanh menu")
  for (const entry of danhMuc) add(`/danh-muc/${entry.slug}`, entry.title, "Bộ lọc danh mục")
  for (const [slug, page] of Object.entries(cmsPages)) add(`/pages/${slug}`, page.title, "Trang nội dung")
  for (const page of extra) add(page.href, page.label, "Trang nội dung")
  return items
}

export function destinationLabel(href: string) {
  return menuDestinations().find((item) => item.href === href)?.label ?? "Trang đang gắn"
}
