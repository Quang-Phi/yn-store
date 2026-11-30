import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { adminProducts } from "@/modules/yn/admin/model"
import { MediaBoard } from "@/modules/yn/admin/media-board"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Hình ảnh" }
export const instant = false

export default async function MediaPage() {
  const [media, products] = await Promise.all([listMedia(), Promise.resolve(adminProducts())])
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Hình ảnh" text="Thư viện ảnh của hàng. Ảnh chính là ảnh trên thẻ sản phẩm và trong giỏ." />
      <MediaBoard media={media} products={products.filter((product) => !product.hidden)} />
    </div>
  )
}
