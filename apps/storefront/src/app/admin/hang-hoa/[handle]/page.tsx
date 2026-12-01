import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { catalogProducts } from "@/data/catalog"
import { listMedia } from "@/lib/catalog-store"
import { categoryOptions, chipChoices, editorTypes, suggestedDetails, toAdminProduct } from "@/modules/yn/admin/model"
import { ProductEditor } from "@/modules/yn/admin/product-editor"

type Props = { params: Promise<{ handle: string }> }

export const metadata: Metadata = { title: "Sửa hàng" }
export const instant = false

export default async function EditProductPage({ params }: Props) {
  const { handle } = await params
  const product = catalogProducts.find((item) => item.handle === handle)
  if (!product) notFound()
  const media = await listMedia()

  return (
    <div className="px-4 py-6 lg:px-8">
      <ProductEditor
        title={product.name}
        text={`${product.custom ? "Hàng tự thêm" : "Hàng trong danh mục gốc"} · YN-${product.handle.toUpperCase()}`}
        product={toAdminProduct(product)}
        categories={categoryOptions()}
        media={media}
        types={editorTypes()}
        suggested={suggestedDetails(product)}
        chipChoices={chipChoices()}
      />
    </div>
  )
}
