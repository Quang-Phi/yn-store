import type { Metadata } from "next"

import { CheckoutConfirm } from "@/modules/yn/checkout-confirm"

export const metadata: Metadata = { title: "Xác nhận đơn" }
export const instant = false

export default function ConfirmPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Xác nhận đơn</h1>
      <CheckoutConfirm />
    </div>
  )
}
