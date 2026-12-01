import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { currentAccount } from "@/lib/account-session"
import { AccountScreen } from "@/modules/yn/account-screen"

export const metadata: Metadata = { title: "Đăng ký" }
export const instant = false

export default async function RegisterPage() {
  if (await currentAccount()) redirect("/accounts")
  return <AccountScreen initial="register" />
}
