"use client"

import { useActionState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { submitAccount } from "@/modules/yn/account-action"

export function AccountForm({ mode }: { mode: "login" | "register" }) {
  const [state, formAction, pending] = useActionState(submitAccount, { message: "" })
  const login = mode === "login"

  return (
    <form className="mx-auto max-w-md space-y-4 px-4 py-10" action={formAction}>
      <h1 className="text-2xl font-semibold">{login ? "Đăng nhập" : "Đăng ký tài khoản"}</h1>
      {login ? null : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            Tên
            <Input name="firstName" required autoComplete="given-name" />
          </label>
          <label className="space-y-1 text-sm">
            Họ
            <Input name="lastName" required autoComplete="family-name" />
          </label>
        </div>
      )}
      <label className="block space-y-1 text-sm">
        Email
        <Input name="email" type="email" required autoComplete="email" />
      </label>
      <label className="block space-y-1 text-sm">
        Mật khẩu
        <Input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={login ? "current-password" : "new-password"}
        />
      </label>
      {login ? null : (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="terms" required className="mt-1" />
          Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật.
        </label>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {login ? "Đăng nhập" : "Đăng ký"}
      </Button>
      {state.message ? <p className="text-sm text-muted-foreground">{state.message}</p> : null}
      <p className="text-sm">
        {login ? (
          <Link href="/accounts/register" className="text-primary hover:underline">
            Chưa có tài khoản? Đăng ký
          </Link>
        ) : (
          <Link href="/accounts/login" className="text-primary hover:underline">
            Đã có tài khoản? Đăng nhập
          </Link>
        )}
      </p>
    </form>
  )
}
