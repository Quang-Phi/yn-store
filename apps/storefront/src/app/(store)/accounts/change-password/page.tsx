import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { currentAccount } from "@/lib/account-session"
import { AccountFrame } from "@/modules/yn/account-frame"
import { PasswordForm } from "@/modules/yn/password-form"

export const metadata: Metadata = { title: "Đổi mật khẩu" }
export const instant = false

export default async function ChangePasswordPage() {
  const account = await currentAccount()
  if (!account) redirect("/accounts/login")
  return (
    <AccountFrame title="Đổi mật khẩu" current="password">
      <p className="mb-4 text-sm text-muted-foreground">Nhập mật khẩu đang dùng, rồi chọn mật khẩu mới. Bạn vẫn ở trong tài khoản này.</p>
      <PasswordForm />
    </AccountFrame>
  )
}
