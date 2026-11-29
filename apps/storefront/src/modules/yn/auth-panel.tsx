"use client"

import { useActionState, type ComponentProps, type ReactNode } from "react"
import { Lock, Mail, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { submitAccount } from "@/modules/yn/account-action"

type Mode = "login" | "register"

export function AuthPanel({
  mode,
  onModeChange,
}: {
  mode: Mode
  onModeChange: (mode: Mode) => void
}) {
  const register = mode === "register"

  return (
    <>
      <div className={`auth-stage ${register ? "is-register" : ""}`}>
        <div className="auth-form auth-signup">
          <RegisterFields />
        </div>
        <div className="auth-form auth-signin">
          <LoginFields />
        </div>
        <div className="auth-overlay-wrap">
          <div className="auth-overlay">
            <div className="auth-overlay-panel auth-overlay-left">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
              <h2 className="text-3xl font-semibold">Chào mừng trở lại</h2>
              <p className="max-w-xs text-sm leading-6 text-white/85">
                Đăng nhập để xem đơn và cấu hình PC đang dựng.
              </p>
              <button type="button" className="auth-ghost" onClick={() => onModeChange("login")}>
                Đăng nhập
              </button>
            </div>
            <div className="auth-overlay-panel auth-overlay-right">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
              <h2 className="text-3xl font-semibold">Mới ghé cửa hàng?</h2>
              <p className="max-w-xs text-sm leading-6 text-white/85">
                Tạo tài khoản để theo dõi đơn và giữ cấu hình máy.
              </p>
              <button type="button" className="auth-ghost" onClick={() => onModeChange("register")}>
                Đăng ký
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-mobile overflow-hidden rounded-3xl bg-card shadow-2xl">
        <div className="relative overflow-hidden px-5 py-6 text-white">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(155deg, oklch(0.42 0.16 27 / 0.94), oklch(0.22 0.04 25 / 0.92)), url(/media/setup.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="relative">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
            <h2 className="mt-1 text-2xl font-semibold">
              {register ? "Tạo tài khoản" : "Đăng nhập"}
            </h2>
            <button
              type="button"
              className="auth-ghost mt-3"
              onClick={() => onModeChange(register ? "login" : "register")}
            >
              {register ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
            </button>
          </div>
        </div>
        <div className="px-5 py-5">
          {register ? (
            <div className="auth-enter">
              <RegisterFields />
            </div>
          ) : (
            <div className="auth-enter-back">
              <LoginFields />
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function LoginFields() {
  const [state, action, pending] = useActionState(submitAccount, { message: "" })
  return (
    <form action={action} className="flex h-full flex-col justify-center gap-3 overflow-y-auto px-1 md:px-10">
      <div className="mb-1 hidden md:block">
        <h2 className="text-2xl font-semibold">Đăng nhập</h2>
        <p className="mt-1 text-sm text-muted-foreground">Email và mật khẩu của tài khoản cửa hàng.</p>
      </div>
      <Field label="Email" icon={<Mail className="size-4" />} name="email" type="email" autoComplete="email" required />
      <Field
        label="Mật khẩu"
        icon={<Lock className="size-4" />}
        name="password"
        type="password"
        autoComplete="current-password"
        required
        minLength={8}
      />
      <Button type="submit" className="mt-1 h-11 w-full rounded-xl" disabled={pending}>
        Đăng nhập
      </Button>
      {state.message ? <p className="text-sm text-muted-foreground">{state.message}</p> : null}
    </form>
  )
}

function RegisterFields() {
  const [state, action, pending] = useActionState(submitAccount, { message: "" })
  return (
    <form action={action} className="flex h-full flex-col justify-center gap-3 overflow-y-auto px-1 md:px-10">
      <div className="mb-1 hidden md:block">
        <h2 className="text-2xl font-semibold">Tạo tài khoản</h2>
        <p className="mt-1 text-sm text-muted-foreground">Một tài khoản cho đơn hàng và cấu hình PC.</p>
      </div>
      <div className="grid gap-3">
        <Field label="Tên" icon={<User className="size-4" />} name="firstName" autoComplete="given-name" required />
        <Field label="Họ" icon={<User className="size-4" />} name="lastName" autoComplete="family-name" required />
      </div>
      <Field label="Email" icon={<Mail className="size-4" />} name="email" type="email" autoComplete="email" required />
      <Field
        label="Mật khẩu"
        icon={<Lock className="size-4" />}
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
      />
      <label className="flex items-start gap-2 text-left text-sm leading-5">
        <input type="checkbox" name="terms" required className="mt-1" />
        Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật.
      </label>
      <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending}>
        Đăng ký
      </Button>
      {state.message ? <p className="text-sm text-muted-foreground">{state.message}</p> : null}
    </form>
  )
}

function Field({
  label,
  icon,
  ...props
}: ComponentProps<"input"> & { label: string; icon?: ReactNode }) {
  return (
    <label className="block text-left text-sm">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <span className="relative block">
        {icon ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
        ) : null}
        <Input
          {...props}
          className={`h-11 rounded-xl border-transparent bg-[#f3efe9] px-3 ${icon ? "pl-10" : ""}`}
        />
      </span>
    </label>
  )
}
