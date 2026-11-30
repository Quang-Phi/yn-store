import type { Metadata } from "next"

import { getNavigation } from "@/lib/navigation"
import { MenuEditor } from "@/modules/yn/menu-editor"

export const metadata: Metadata = { title: "Menu" }

export const instant = false

export default async function MenuAdminPage() {
  const menu = await getNavigation()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Menu cửa hàng</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Đây là thanh PC/Máy bàn, Linh kiện máy tính, Card/VGA… trên header. Cấp 1 là mục ngang.
        Cấp 2 là cột khi khách mở menu. Cấp 3 là từng dòng trong cột.
      </p>
      <div className="mt-6">
        <MenuEditor initial={menu} />
      </div>
    </div>
  )
}
