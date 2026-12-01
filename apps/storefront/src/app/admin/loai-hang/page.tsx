import type { Metadata } from "next"

import { readCatalogTypes } from "@/lib/catalog-types"
import { TypeEditor } from "@/modules/yn/type-editor"

export const metadata: Metadata = { title: "Loại hàng" }

export const instant = false

export default function CatalogTypeAdminPage() {
  const file = readCatalogTypes()

  return (
    <div className="px-4 py-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">Loại hàng và bộ lọc</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Mỗi loại hàng có bộ lọc riêng. Mở một thuộc tính để sửa danh sách giá trị: ASUS, MSI, dòng VGA, VRAM và các lựa chọn còn lại nằm ở đó.
        Trang danh mục hiện đủ các lựa chọn, kể cả khi chưa có sản phẩm khớp. Slug hoặc tiền tố quyết định trang nào dùng bộ đó.
      </p>
      <div className="mt-6">
        <TypeEditor initial={file} />
      </div>
    </div>
  )
}
