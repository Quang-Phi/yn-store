"use client"

import { useState, useTransition } from "react"
import Link from "next/link"

import { saveStocks } from "@/lib/catalog-actions"
import { lowStockAt } from "@/lib/stock"
import type { AdminProduct } from "@/modules/yn/admin/model"
import { Button } from "@/components/ui/button"

export function InventoryBoard({ products, reserved }: { products: AdminProduct[]; reserved: Record<string, number> }) {
  const [rows, setRows] = useState(products)
  const [filter, setFilter] = useState("attention")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const dirty = rows.filter((row, index) => row.stock !== products[index]?.stock)
  const heldOf = (handle: string) => reserved[handle] ?? 0
  const availableOf = (product: AdminProduct) => Math.max(0, product.stock - heldOf(product.handle))
  const shown = rows.filter((product) => {
    const available = availableOf(product)
    if (product.hidden || product.price == null) return filter === "all"
    if (filter === "out") return available <= 0
    if (filter === "low") return available > 0 && available <= lowStockAt
    if (filter === "attention") return available <= lowStockAt
    return true
  })

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Lọc tồn" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="attention">Cần chú ý</option>
          <option value="out">Hết hàng</option>
          <option value="low">Sắp hết</option>
          <option value="all">Toàn bộ mã</option>
        </select>
        <Button
          type="button"
          disabled={pending || dirty.length === 0}
          onClick={() => {
            startTransition(async () => {
              const result = await saveStocks(dirty.map((product) => ({ handle: product.handle, stock: product.stock })))
              setMessage(result.message)
            })
          }}
        >
          {pending ? "Đang lưu" : `Lưu ${dirty.length} mã`}
        </Button>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Hàng</th>
              <th className="px-3 py-2 font-medium">Trong kho</th>
              <th className="px-3 py-2 font-medium">Đang giữ</th>
              <th className="px-3 py-2 font-medium">Có thể bán</th>
              <th className="px-3 py-2 font-medium">Chênh</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((product) => {
              const origin = products.find((item) => item.handle === product.handle)?.stock ?? product.stock
              return (
                <tr key={product.handle} className="border-t">
                  <td className="px-3 py-2">
                    <Link href={`/admin/hang-hoa/${product.handle}`} className="font-medium hover:text-primary">
                      {product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{product.sku}</p>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      value={product.stock}
                      inputMode="numeric"
                      aria-label={`Trong kho ${product.name}`}
                      onChange={(event) => {
                        const stock = Math.max(0, Math.round(Number(event.target.value.replace(/\D/g, "")) || 0))
                        setRows((current) => current.map((item) => (item.handle === product.handle ? { ...item, stock } : item)))
                      }}
                      className="h-8 w-24 rounded-lg border bg-background px-2"
                    />
                  </td>
                  <td className="px-3 py-2">{heldOf(product.handle)}</td>
                  <td className="px-3 py-2">{availableOf(product)}</td>
                  <td className="px-3 py-2 text-muted-foreground">{product.stock - origin}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {shown.length === 0 ? <p className="px-4 py-8 text-sm text-muted-foreground">Không có mã trong bộ lọc này.</p> : null}
      </div>
    </div>
  )
}
