import type { Metadata } from "next"

import { CheckoutForm } from "@/modules/yn/checkout-form"

export const metadata: Metadata = { title: "Thông tin giao nhận" }
export const instant = false

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Thông tin giao nhận</h1>
      <CheckoutForm />
    </div>
  )
}
