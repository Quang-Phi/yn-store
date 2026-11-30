import type { Metadata } from "next"

import { readOrders } from "@/lib/orders"
import { OrderBoard } from "@/modules/yn/admin/order-board"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Đơn hàng" }
export const instant = false

export default async function OrdersAdminPage() {
  const orders = await readOrders()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Đơn hàng"
        text="Đơn khách đặt trên cửa hàng vào sổ này và trừ tồn. Đổi trạng thái khi đã gọi xác nhận, giao, hoặc hoàn tất."
      />
      <OrderBoard orders={orders} />
    </div>
  )
}
