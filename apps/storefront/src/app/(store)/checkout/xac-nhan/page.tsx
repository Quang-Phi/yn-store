import type { Metadata } from "next"
import { cookies } from "next/headers"

import { cartCookie, draftCookie, parseCartCookie } from "@/lib/cart-cookie"
import { parseDraft } from "@/lib/checkout-policy"
import { CheckoutConfirm } from "@/modules/yn/checkout-confirm"

export const metadata: Metadata = { title: "Xác nhận đơn" }
export const instant = false

export default async function ConfirmPage() {
  const jar = await cookies()
  const raw = jar.get(draftCookie)?.value
  let draft = null
  if (raw) {
    try {
      const text = raw.trim().startsWith("{") ? raw : decodeURIComponent(raw)
      draft = parseDraft(JSON.parse(text))
    } catch {
      draft = null
    }
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Xác nhận đơn</h1>
      <CheckoutConfirm initialLines={parseCartCookie(jar.get(cartCookie)?.value)} initialDraft={draft} />
    </div>
  )
}
