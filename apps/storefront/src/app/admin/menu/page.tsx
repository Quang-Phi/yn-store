import type { Metadata } from "next"

import { readContent } from "@/lib/content-store"
import { getNavigation } from "@/lib/navigation"
import { MenuEditor } from "@/modules/yn/menu-editor"

export const metadata: Metadata = { title: "Menu" }

export const instant = false

export default async function MenuAdminPage() {
  const [menu, content] = await Promise.all([getNavigation(), readContent()])
  const pages = [
    ...content.pages.map((page) => ({ href: `/pages/${page.slug}`, label: page.title })),
    ...content.posts.map((post) => ({ href: `/tin-tuc/${post.slug}`, label: post.title })),
  ]

  return (
    <div className="px-4 py-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">Menu cửa hàng</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Đây là thanh PC/Máy bàn, Linh kiện máy tính, Card/VGA… trên header. Cấp 1 là mục ngang.
        Cấp 2 là cột khi khách mở menu. Cấp 3 là từng dòng trong cột.
      </p>
      <div className="mt-6">
        <MenuEditor initial={menu} pages={pages} />
      </div>
    </div>
  )
}
