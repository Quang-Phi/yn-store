import type { Metadata } from "next"

import { AccountScreen } from "@/modules/yn/account-screen"

export const metadata: Metadata = { title: "Đăng ký" }

export default function RegisterPage() {
  return <AccountScreen initial="register" />
}
