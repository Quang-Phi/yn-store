"use client"

import { useState, useTransition } from "react"

import { saveEmailSettings } from "@/lib/settings-actions"
import type { EmailSettings } from "@/lib/settings"
import { Button } from "@/components/ui/button"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function EmailForm({ initial }: { initial: EmailSettings }) {
  const [mail, setMail] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function set<K extends keyof EmailSettings>(key: K, value: EmailSettings[K]) {
    setMail((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <form
        className="space-y-3 rounded-2xl border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault()
          startTransition(async () => {
            const result = await saveEmailSettings(mail)
            setMessage(result.message)
          })
        }}
      >
        <label className="block text-sm">
          Tên người gửi
          <input value={mail.fromName} onChange={(event) => set("fromName", event.target.value)} className={field} />
        </label>
        <label className="block text-sm">
          Email gửi
          <input value={mail.fromEmail} onChange={(event) => set("fromEmail", event.target.value)} className={field} />
        </label>
        <label className="block text-sm">
          Email trả lời
          <input value={mail.replyTo} onChange={(event) => set("replyTo", event.target.value)} className={field} />
        </label>
        <label className="block text-sm">
          Email nhận thông báo nội bộ
          <input value={mail.notifyEmail} onChange={(event) => set("notifyEmail", event.target.value)} className={field} />
        </label>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
          <label className="block text-sm">
            Máy chủ SMTP
            <input value={mail.host} onChange={(event) => set("host", event.target.value)} placeholder="smtp.example.com" className={field} />
          </label>
          <label className="block text-sm">
            Cổng
            <input value={mail.port} inputMode="numeric" onChange={(event) => set("port", Number(event.target.value.replace(/\D/g, "")) || 587)} className={field} />
          </label>
        </div>
        <label className="block text-sm">
          Tài khoản SMTP
          <input value={mail.user} onChange={(event) => set("user", event.target.value)} className={field} />
        </label>
        <p className="text-sm text-muted-foreground">Mật khẩu SMTP nhập trên máy chủ khi nối gửi thư, không lưu trong trang này.</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={mail.onOrder} onChange={(event) => set("onOrder", event.target.checked)} />
          Báo đơn mới cho cửa hàng và gửi biên nhận cho khách
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={mail.onLowStock} onChange={(event) => set("onLowStock", event.target.checked)} />
          Báo khi tồn xuống từ 3 chiếc
        </label>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu" : "Lưu cấu hình thư"}
        </Button>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </form>
      <aside className="rounded-2xl border bg-card p-4 text-sm leading-6">
        <h2 className="font-semibold">Mẫu thư đơn hàng</h2>
        <p className="mt-2 text-muted-foreground">
          Từ {mail.fromName} &lt;{mail.fromEmail}&gt;
          <br />
          Trả lời {mail.replyTo}
        </p>
        <p className="mt-3 font-medium">Đơn YN—— đã đặt tại {mail.fromName}</p>
        <p className="mt-2">
          Cảm ơn bạn đã đặt hàng. Cửa hàng sẽ gọi xác nhận trước khi giao. Bản sao gửi tới {mail.notifyEmail}
          {mail.onOrder ? "" : " khi bật thông báo đơn"}.
        </p>
        <p className="mt-3 text-muted-foreground">
          {mail.host ? `Máy chủ ${mail.host}:${mail.port} đã được khai.` : "Chưa có máy chủ SMTP, nên thư chưa gửi ra ngoài."}
        </p>
      </aside>
    </div>
  )
}
