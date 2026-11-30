"use client"

import { useState, useTransition } from "react"

import { saveShopSettings } from "@/lib/settings-actions"
import type { ShopSettings } from "@/lib/settings"
import { Button } from "@/components/ui/button"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function ShopForm({ initial }: { initial: ShopSettings }) {
  const [shop, setShop] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function set<K extends keyof ShopSettings>(key: K, value: ShopSettings[K]) {
    setShop((current) => ({ ...current, [key]: value }))
  }

  return (
    <form
      className="max-w-2xl space-y-3 rounded-2xl border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await saveShopSettings(shop)
          setMessage(result.message)
        })
      }}
    >
      <label className="block text-sm">
        Tên cửa hàng
        <input value={shop.name} onChange={(event) => set("name", event.target.value)} className={field} />
      </label>
      <label className="block text-sm">
        Điện thoại
        <input value={shop.phoneDisplay} onChange={(event) => set("phoneDisplay", event.target.value)} className={field} />
      </label>
      <label className="block text-sm">
        Email
        <input value={shop.email} onChange={(event) => set("email", event.target.value)} className={field} />
      </label>
      <label className="block text-sm">
        Địa chỉ
        <textarea value={shop.address} onChange={(event) => set("address", event.target.value)} rows={2} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm" />
      </label>
      <label className="block text-sm">
        Giờ mở cửa
        <input value={shop.hours} onChange={(event) => set("hours", event.target.value)} className={field} />
      </label>
      <label className="block text-sm">
        Zalo
        <input value={shop.zalo} onChange={(event) => set("zalo", event.target.value)} className={field} />
      </label>
      <label className="block text-sm">
        Messenger
        <input value={shop.messenger} onChange={(event) => set("messenger", event.target.value)} className={field} />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu" : "Lưu cửa hàng"}
      </Button>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
    </form>
  )
}
