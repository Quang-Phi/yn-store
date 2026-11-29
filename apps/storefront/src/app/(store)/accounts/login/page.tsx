import type { Metadata } from "next"

import { AccountForm } from "@/modules/yn/account-form"

export const metadata: Metadata = { title: "Đăng nhập" }

export default function LoginPage() {
  return <AccountForm mode="login" />
}
