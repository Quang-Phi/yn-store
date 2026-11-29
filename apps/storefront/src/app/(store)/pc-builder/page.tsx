import type { Metadata } from "next"

import { PcBuilder } from "@/modules/yn/pc-builder"

export const metadata: Metadata = { title: "Xây dựng cấu hình PC" }

export default function PcBuilderPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Xây dựng cấu hình PC</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Chọn linh kiện từng vị trí. Trang báo khi socket, loại RAM, kích thước case hoặc công suất nguồn chưa khớp.
        </p>
      </div>
      <PcBuilder />
    </div>
  )
}
