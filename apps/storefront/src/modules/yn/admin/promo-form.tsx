"use client"

import { useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import type { PromoRule } from "@/lib/checkout-policy"
import { savePromoRules } from "@/lib/desk-actions"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function PromoForm({ initial }: { initial: PromoRule[] }) {
  const [rules, setRules] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function patch(index: number, next: Partial<PromoRule>) {
    setRules((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)))
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await savePromoRules(rules)
          setMessage(result.message)
          if (result.ok) setRules(result.rules)
        })
      }}
    >
      {rules.map((rule, index) => (
        <div key={`${rule.code}-${index}`} className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-2">
          <label className="text-sm">
            Mã
            <input value={rule.code} onChange={(event) => patch(index, { code: event.target.value.toUpperCase() })} className={field} />
          </label>
          <label className="text-sm">
            Kiểu
            <select value={rule.kind} onChange={(event) => patch(index, { kind: event.target.value === "ship" ? "ship" : "percent" })} className={field}>
              <option value="percent">Giảm theo phần trăm</option>
              <option value="ship">Miễn phí vận chuyển</option>
            </select>
          </label>
          <label className="text-sm">
            Phần trăm
            <input value={rule.percent} inputMode="numeric" onChange={(event) => patch(index, { percent: Number(event.target.value.replace(/\D/g, "")) || 0 })} className={field} />
          </label>
          <label className="text-sm">
            Trần giảm (đ)
            <input value={rule.cap} inputMode="numeric" onChange={(event) => patch(index, { cap: Number(event.target.value.replace(/\D/g, "")) || 0 })} className={field} />
          </label>
          <label className="text-sm md:col-span-2">
            Câu khách thấy
            <input value={rule.label} onChange={(event) => patch(index, { label: event.target.value })} className={field} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={rule.active} onChange={(event) => patch(index, { active: event.target.checked })} />
            Đang mở
          </label>
          <div className="md:text-right">
            <Button type="button" variant="ghost" onClick={() => setRules((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
              Xóa mã
            </Button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setRules((current) => [...current, { code: "", kind: "percent", percent: 10, cap: 0, active: true, label: "" }])}
        >
          Thêm mã
        </Button>
        <Button type="submit" disabled={pending}>{pending ? "Đang lưu" : "Lưu mã giảm"}</Button>
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
    </form>
  )
}
