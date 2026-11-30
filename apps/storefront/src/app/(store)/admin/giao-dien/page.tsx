import type { Metadata } from "next"

import { getTheme } from "@/lib/theme-store"
import { ThemeEditor } from "@/modules/yn/theme-editor"

export const metadata: Metadata = { title: "Giao diện" }

export const instant = false

export default async function ThemeAdminPage() {
  const theme = await getTheme()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Giao diện cửa hàng</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Màu chính dùng chung cho cả site. Sáng và tối là lớp nền, khách vẫn tự đổi được trên header.
      </p>
      <div className="mt-6">
        <ThemeEditor initial={theme} />
      </div>
    </div>
  )
}
