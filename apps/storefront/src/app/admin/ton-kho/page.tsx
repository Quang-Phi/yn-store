import type { Metadata } from "next"

import { stockOf, readCatalogOps } from "@/lib/catalog-store"
import { overlayInventory } from "@/lib/sale-db"
import { reservedCounts } from "@/lib/sale-engine"
import { lowStockAt } from "@/lib/stock"
import { adminProducts } from "@/modules/yn/admin/model"
import { InventoryBoard } from "@/modules/yn/admin/inventory-board"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Tồn kho" }
export const instant = false

export default async function InventoryPage() {
  const ops = await readCatalogOps()
  await overlayInventory(ops)
  const products = adminProducts()
    .filter((product) => !product.hidden)
    .map((product) => {
      const onHand = stockOf(ops, product.handle)
      return onHand == null ? product : { ...product, stock: onHand }
    })
  const reserved = await reservedCounts()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Tồn kho"
        text={`Ngưỡng sắp hết là ${lowStockAt} chiếc. Ô trong kho là số đang nằm ở cửa hàng. Đơn chưa giao được giữ riêng, nên có thể bán bằng trong kho trừ đang giữ. Khi chuyển đơn sang đang giao, số trong kho mới giảm. Hủy trước lúc đó thì phần đang giữ được trả lại.`}
      />
      <InventoryBoard products={products} reserved={reserved} />
    </div>
  )
}
