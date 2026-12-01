import type { Metadata } from "next"
import { cookies } from "next/headers"

import { cartCookie, parseCartCookie } from "@/lib/cart-cookie"
import { readPromos } from "@/lib/promo-store"
import { CartView } from "@/modules/yn/cart-view"

export const metadata: Metadata = { title: "Giỏ hàng" }
export const instant = false

export default async function CartPage() {
  const jar = await cookies()
  const initial = parseCartCookie(jar.get(cartCookie)?.value)
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Giỏ hàng</h1>
      <CartView initial={initial} promos={readPromos()} />
    </div>
  )
}
