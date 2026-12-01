import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { categoryOptions, editorTypes, suggestedDetails } from "@/modules/yn/admin/model"
import { ProductEditor } from "@/modules/yn/admin/product-editor"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Thêm hàng" }
export const instant = false

export default async function NewProductPage() {
  const media = await listMedia()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Thêm hàng" text="Chọn nhóm đúng loại hàng. Form hiện thuộc tính của loại đó để nhập thông số hiện trên trang." />
      <ProductEditor product={null} categories={categoryOptions()} media={media} types={editorTypes()} suggested={suggestedDetails(null)} />
    </div>
  )
}
