import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { sampleProducts } from "@/data/catalog"
import { ProductGrid } from "@/modules/yn/product-card"

export const metadata: Metadata = { title: "Giỏ hàng" }

export default function CartPage() {
  const suggestions = sampleProducts.filter((product) => product.price != null).slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Giỏ hàng</h1>
      <div className="mt-6 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-lg font-medium">Giỏ hàng của bạn đang trống</p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Giỏ và đặt hàng sẽ lưu trên Medusa: họ tên, số điện thoại, email, địa chỉ, ghi chú,
          tiền mặt khi nhận hoặc chuyển khoản.
        </p>
        <Button className="mt-4" nativeButton={false} render={<Link href="/" />}>
          Tiếp tục xem hàng
        </Button>
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">Đang được xem nhiều</h2>
        <div className="mt-4">
          <ProductGrid products={suggestions} />
        </div>
      </section>
    </div>
  )
}
