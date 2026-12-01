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
        text="Đơn tạo lúc khách xác nhận và giữ đủ số lượng. Chuyển khoản giữ 24 giờ; bấm Đã nhận tiền để chốt. Hủy trước khi giao thì trả phần đang giữ. Chuyển sang đang giao thì số trong kho mới giảm."
      />
      <OrderBoard orders={orders} />
    </div>
  )
}
