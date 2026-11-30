import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { categoryOptions } from "@/modules/yn/admin/model"
import { ProductEditor } from "@/modules/yn/admin/product-editor"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Thêm hàng" }
export const instant = false

export default async function NewProductPage() {
  const media = await listMedia()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Thêm hàng" text="Hàng mới hiện cùng danh mục hiện có. Mã viết thường, không dấu, dùng gạch ngang." />
      <ProductEditor product={null} categories={categoryOptions()} media={media} />
    </div>
  )
}
