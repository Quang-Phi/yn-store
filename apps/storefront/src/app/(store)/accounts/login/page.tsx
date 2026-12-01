import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { currentAccount } from "@/lib/account-session"
import { AccountScreen } from "@/modules/yn/account-screen"

export const metadata: Metadata = { title: "Đăng nhập" }
export const instant = false

export default async function LoginPage() {
  if (await currentAccount()) redirect("/accounts")
  return <AccountScreen initial="login" />
}
