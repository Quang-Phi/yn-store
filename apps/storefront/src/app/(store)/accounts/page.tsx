import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { currentAccount, listMyOrders } from "@/lib/account-session"
import { AccountFrame } from "@/modules/yn/account-frame"

export const metadata: Metadata = { title: "Tài khoản" }
export const instant = false

export default async function AccountPage() {
  const account = await currentAccount()
  if (!account) redirect("/accounts/login")
  const orders = await listMyOrders()
  return (
    <AccountFrame title="Tài khoản" current="home">
      <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <h2 className="font-semibold">{account.name}</h2>
        <dl className="mt-3 space-y-2 text-sm">
          {account.email ? (
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd>{account.email}</dd>
            </div>
          ) : null}
          {account.phone ? (
            <div>
              <dt className="text-muted-foreground">Số điện thoại</dt>
              <dd>{account.phone}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Đơn đã đặt</dt>
            <dd>{orders.length}</dd>
          </div>
        </dl>
      </section>
    </AccountFrame>
  )
}
