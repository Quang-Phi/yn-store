import type { Metadata } from "next"

import { AccountScreen } from "@/modules/yn/account-screen"

export const metadata: Metadata = { title: "Đăng nhập" }

export default function LoginPage() {
  return <AccountScreen initial="login" />
}
