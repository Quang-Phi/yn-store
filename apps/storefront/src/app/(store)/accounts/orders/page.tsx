import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { currentAccount, listMyOrders } from "@/lib/account-session"
import { formatVnd } from "@/lib/money"
import { statusLabel } from "@/lib/order-model"
import { AccountFrame } from "@/modules/yn/account-frame"

export const metadata: Metadata = { title: "Đơn hàng của tôi" }
export const instant = false

export default async function AccountOrdersPage() {
  const account = await currentAccount()
  if (!account) redirect("/accounts/login")
  const orders = await listMyOrders()
  return (
    <AccountFrame title="Đơn hàng" current="orders">
      {orders.length === 0 ? (
        <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          Chưa có đơn nào gắn với email hoặc số điện thoại của tài khoản này.
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.code}>
              <Link href={`/order-status/${order.code}?phone=${order.phone}`} className="block rounded-2xl border bg-card p-4 shadow-sm hover:border-primary">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{order.code}</span>
                  <span className="text-sm font-semibold text-primary">{formatVnd(order.total)}</span>
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {when(order.createdAt)} · {order.status ? statusLabel(order.status) : "Đã đặt"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AccountFrame>
  )
}

function when(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Saigon",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}
