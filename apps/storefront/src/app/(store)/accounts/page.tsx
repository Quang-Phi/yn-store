import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { currentAccount, listMyOrders } from "@/lib/account-session"
import { AccountFrame } from "@/modules/yn/account-frame"
import { AccountProfile } from "@/modules/yn/account-profile"

export const metadata: Metadata = { title: "Tài khoản" }
export const instant = false

export default async function AccountPage() {
  const account = await currentAccount()
  if (!account) redirect("/accounts/login")
  const orders = await listMyOrders()
  return (
    <AccountFrame title="Tài khoản" current="home">
      <p className="mb-4 text-sm text-muted-foreground">Đã đặt {orders.length} đơn.</p>
      <AccountProfile name={account.name} email={account.email} phone={account.phone} />
    </AccountFrame>
  )
}
