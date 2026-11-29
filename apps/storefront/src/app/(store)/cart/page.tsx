import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Giỏ hàng" }

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Giỏ hàng</h1>
      <div className="mt-6 rounded-2xl border p-6">
        <p className="font-medium">Giỏ hàng của bạn đang trống</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Giỏ và đặt hàng sẽ lưu trên Medusa: họ tên, số điện thoại, email, địa chỉ, ghi chú,
          tiền mặt khi nhận hoặc chuyển khoản. Không gán sẵn họ là khách lẻ hay thành phố giả.
        </p>
        <Button className="mt-4" nativeButton={false} render={<Link href="/" />}>
          Tiếp tục xem hàng
        </Button>
      </div>
    </div>
  )
}
