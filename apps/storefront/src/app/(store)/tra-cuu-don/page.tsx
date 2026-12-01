import type { Metadata } from "next"

import { OrderLookup } from "@/modules/yn/order-lookup"

export const metadata: Metadata = { title: "Tra cứu đơn hàng" }

export default function OrderLookupPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Tra cứu đơn hàng</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Nhập mã đơn và số điện thoại người đặt. Sổ trên máy chủ là bản đối soát. Cột bên cạnh là đơn vừa xác nhận trên trình duyệt này.
      </p>
      <div className="mt-6">
        <OrderLookup />
      </div>
    </div>
  )
}
