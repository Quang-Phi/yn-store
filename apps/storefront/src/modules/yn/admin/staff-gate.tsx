"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { changeStaff, loginStaff, logoutStaff, setupStaff } from "@/lib/staff-actions"

export function StaffGate({ mode }: { mode: "setup" | "login" }) {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  return (
    <div className="grid min-h-svh place-items-center bg-background px-4">
      <form
        className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault()
          startTransition(async () => {
            const result = mode === "setup" ? await setupStaff(password) : await loginStaff(password)
            setMessage(result.message)
            if (result.ok) router.refresh()
          })
        }}
      >
        <h1 className="text-xl font-semibold">{mode === "setup" ? "Đặt mật khẩu quản trị" : "Vào quản trị"}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {mode === "setup"
            ? "Lần đầu mở khu quản trị. Mật khẩu này chỉ dùng cho nhân viên cửa hàng, từ 8 ký tự."
            : "Nhập mật khẩu đã đặt cho khu quản trị."}
        </p>
        <label className="mt-4 block text-sm">
          Mật khẩu
          <input
            type="password"
            value={password}
            autoComplete={mode === "setup" ? "new-password" : "current-password"}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 h-10 w-full rounded-lg border bg-background px-3"
          />
        </label>
        <Button type="submit" className="mt-4 w-full" disabled={pending}>
          {pending ? "Đang mở" : mode === "setup" ? "Đặt mật khẩu" : "Đăng nhập"}
        </Button>
        {message ? <p className="mt-3 text-sm text-primary">{message}</p> : null}
      </form>
    </div>
  )
}

export function StaffPasswordForm() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  return (
    <form
      className="max-w-md space-y-3 rounded-2xl border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await changeStaff(current, next)
          setMessage(result.message)
          if (result.ok) {
            setCurrent("")
            setNext("")
          }
        })
      }}
    >
      <label className="block text-sm">
        Mật khẩu hiện tại
        <input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-background px-3" />
      </label>
      <label className="block text-sm">
        Mật khẩu mới
        <input type="password" value={next} onChange={(event) => setNext(event.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-background px-3" />
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Đang lưu" : "Đổi mật khẩu"}</Button>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
    </form>
  )
}

export function StaffLogout() {
  const router = useRouter()
  return (
    <button
      type="button"
      className="text-sm text-muted-foreground hover:text-foreground hover:underline"
      onClick={() => {
        void logoutStaff().then(() => {
          router.refresh()
          window.location.assign("/admin")
        })
      }}
    >
      Đăng xuất
    </button>
  )
}
