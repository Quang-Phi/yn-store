import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { categoryOptions, chipChoices, editorTypes, suggestedDetails } from "@/modules/yn/admin/model"
import { ProductEditor } from "@/modules/yn/admin/product-editor"

export const metadata: Metadata = { title: "Thêm hàng" }
export const instant = false

export default async function NewProductPage() {
  const media = await listMedia()
  return (
    <div className="px-4 py-6 lg:px-8">
      <ProductEditor
        title="Thêm hàng"
        text="Chọn nhóm đúng loại hàng. Lưu nháp giữ hàng nhưng chưa hiện trên cửa hàng."
        product={null}
        categories={categoryOptions()}
        media={media}
        types={editorTypes()}
        suggested={suggestedDetails(null)}
        chipChoices={chipChoices()}
      />
    </div>
  )
}
