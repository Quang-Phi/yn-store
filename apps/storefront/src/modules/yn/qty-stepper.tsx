"use client"

import { Minus, Plus } from "lucide-react"

export function QtyStepper({ qty, max = 99, onChange }: { qty: number; max?: number; onChange: (qty: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-full border bg-card">
      <button
        type="button"
        className="grid size-8 place-items-center disabled:opacity-40"
        aria-label="Giảm số lượng"
        disabled={qty <= 1}
        onClick={() => onChange(qty - 1)}
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-6 text-center text-sm">{qty}</span>
      <button
        type="button"
        className="grid size-8 place-items-center disabled:opacity-40"
        aria-label="Tăng số lượng"
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}
