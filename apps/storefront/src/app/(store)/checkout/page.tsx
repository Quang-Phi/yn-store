import type { Metadata } from "next"
import { cookies } from "next/headers"

import { currentAccount } from "@/lib/account-session"
import { cartCookie, parseCartCookie } from "@/lib/cart-cookie"
import { readPromos } from "@/lib/promo-store"
import { CheckoutForm } from "@/modules/yn/checkout-form"

export const metadata: Metadata = { title: "Thông tin giao nhận" }
export const instant = false

export default async function CheckoutPage() {
  const [account, jar] = await Promise.all([currentAccount(), cookies()])
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Thông tin giao nhận</h1>
      <CheckoutForm account={account} initialLines={parseCartCookie(jar.get(cartCookie)?.value)} promos={readPromos()} />
    </div>
  )
}
