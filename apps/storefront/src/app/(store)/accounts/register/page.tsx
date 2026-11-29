import type { Metadata } from "next"

import { AccountForm } from "@/modules/yn/account-form"

export const metadata: Metadata = { title: "Đăng ký" }

export default function RegisterPage() {
  return <AccountForm mode="register" />
}
