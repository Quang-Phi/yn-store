import type { Metadata } from "next"

import { lowStockAt } from "@/lib/stock"
import { adminProducts } from "@/modules/yn/admin/model"
import { InventoryBoard } from "@/modules/yn/admin/inventory-board"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Tồn kho" }
export const instant = false

export default function InventoryPage() {
  const products = adminProducts().filter((product) => !product.hidden)
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Tồn kho"
        text={`Ngưỡng sắp hết là ${lowStockAt} chiếc. Đơn đặt trên cửa hàng sẽ trừ tồn của mã tương ứng.`}
      />
      <InventoryBoard products={products} />
    </div>
  )
}
