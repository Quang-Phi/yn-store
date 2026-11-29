import type { Metadata } from "next"

import { getNavigation } from "@/lib/navigation"
import { MenuEditor } from "@/modules/yn/menu-editor"

export const metadata: Metadata = { title: "Quản trị menu" }

export const instant = false

export default async function MenuAdminPage() {
  const menu = await getNavigation()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Menu cửa hàng</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Header và menu điện thoại đọc danh sách này, không viết cứng trong component.
      </p>
      <div className="mt-6">
        <MenuEditor initial={menu} />
      </div>
    </div>
  )
}
