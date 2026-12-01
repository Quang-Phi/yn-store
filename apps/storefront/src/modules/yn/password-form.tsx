"use client"

import { useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { changePassword } from "@/lib/account-session"

export function PasswordForm() {
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [show, setShow] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const current = String(data.get("current") ?? "")
    const next = String(data.get("next") ?? "")
    const again = String(data.get("again") ?? "")
    if (next !== again) {
      setMessage("")
      setError("Mật khẩu nhập lại chưa khớp.")
      return
    }
    setPending(true)
    setError("")
    setMessage("")
    try {
      const result = await changePassword({ current, next })
      if (!result.ok) setError(result.message)
      else {
        setMessage(result.message)
        form.reset()
      }
    } catch {
      setError("Chưa đổi được mật khẩu. Thử lại.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
      <Field name="current" label="Mật khẩu hiện tại" show={show} onToggle={() => setShow((value) => !value)} />
      <Field name="next" label="Mật khẩu mới" show={show} onToggle={() => setShow((value) => !value)} />
      <Field name="again" label="Nhập lại mật khẩu mới" show={show} onToggle={() => setShow((value) => !value)} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Đang đổi..." : "Đổi mật khẩu"}
      </Button>
    </form>
  )
}

function Field({ name, label, show, onToggle }: { name: string; label: string; show: boolean; onToggle: () => void }) {
  return (
    <label className="block text-sm">
      {label}
      <span className="mt-1 flex gap-2">
        <Input name={name} type={show ? "text" : "password"} autoComplete="off" required minLength={8} className="h-10" />
        <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg border" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={onToggle}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
    </label>
  )
}
