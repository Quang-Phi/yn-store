import type { Metadata } from "next"

import { CartView } from "@/modules/yn/cart-view"

export const metadata: Metadata = { title: "Giỏ hàng" }

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Giỏ hàng</h1>
      <CartView />
    </div>
  )
}
