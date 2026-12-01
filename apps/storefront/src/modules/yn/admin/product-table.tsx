"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { formatVnd } from "@/lib/money"
import type { AdminProduct } from "@/modules/yn/admin/model"

export function ProductTable({ products }: { products: AdminProduct[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [state, setState] = useState("all")
  const categories = useMemo(() => {
    const map = new Map<string, string>()
    for (const product of products) map.set(product.category, product.categoryLabel)
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "vi"))
  }, [products])
  const shown = products.filter((product) => {
    if (category !== "all" && product.category !== category) return false
    if (state === "selling" && (product.hidden || product.stock <= 0 || product.price == null)) return false
    if (state === "out" && !(product.price != null && product.stock <= 0 && !product.hidden)) return false
    if (state === "hidden" && !product.hidden) return false
    if (state === "ask" && product.price != null) return false
    const hay = `${product.name} ${product.sku} ${product.handle} ${product.condition} ${product.note}`.toLowerCase()
    return hay.includes(query.trim().toLowerCase())
  })

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm tên hoặc mã"
          aria-label="Tìm hàng"
          className="h-9 min-w-52 flex-1 rounded-lg border bg-background px-3 text-sm"
        />
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Nhóm hàng" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="all">Mọi nhóm</option>
          {categories.map(([slug, label]) => (
            <option key={slug} value={slug}>
              {label}
            </option>
          ))}
        </select>
        <select value={state} onChange={(event) => setState(event.target.value)} aria-label="Trạng thái bán" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="all">Mọi trạng thái</option>
          <option value="selling">Đang bán</option>
          <option value="out">Hết hàng</option>
          <option value="ask">Liên hệ</option>
          <option value="hidden">Nháp / ngừng bán</option>
        </select>
      </div>
      <p className="mb-2 text-sm text-muted-foreground">
        {shown.length} / {products.length} mã
      </p>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Hàng</th>
              <th className="px-3 py-2 font-medium">Nhóm</th>
              <th className="px-3 py-2 font-medium">Tình trạng</th>
              <th className="px-3 py-2 font-medium">Giá</th>
              <th className="px-3 py-2 font-medium">Tồn</th>
              <th className="px-3 py-2 font-medium">Ghi chú</th>
              <th className="px-3 py-2 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((product) => (
              <tr key={product.handle} className="border-t">
                <td className="px-3 py-2">
                  <Link href={`/admin/hang-hoa/${product.handle}`} className="flex items-center gap-3 hover:text-primary">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-[#efeae3]">
                      <Image src={product.image} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                    <span>
                      <span className="line-clamp-2 font-medium">{product.name}</span>
                      <span className="text-xs text-muted-foreground">{product.sku}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-2 text-muted-foreground">{product.categoryLabel}</td>
                <td className="max-w-48 px-3 py-2">{product.condition || "—"}</td>
                <td className="px-3 py-2">
                  <span>{product.price == null ? "Liên hệ" : formatVnd(product.price)}</span>
                  {product.cost != null && product.price != null ? (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Vốn {formatVnd(product.cost)} · lời {formatVnd(product.price - product.cost)}
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2">
                  <span className="font-medium">{product.stock}</span>
                  <span className={`mt-1 block w-fit rounded-full px-2 py-0.5 text-[11px] font-medium ${stockTone(product)}`}>{stockLabel(product)}</span>
                </td>
                <td className="max-w-40 px-3 py-2 text-muted-foreground">{product.note || "—"}</td>
                <td className="px-3 py-2">{statusOf(product)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 ? <p className="px-4 py-8 text-sm text-muted-foreground">Không có mã khớp bộ lọc.</p> : null}
      </div>
    </div>
  )
}

function stockLabel(product: AdminProduct) {
  if (product.hidden) return "Không hiện"
  if (product.stock <= 0) return "Hết hàng"
  return "Còn hàng"
}

function stockTone(product: AdminProduct) {
  if (product.hidden || product.stock <= 0) return "bg-muted text-muted-foreground"
  return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
}

function statusOf(product: AdminProduct) {
  if (product.hidden) return "Nháp / ngừng bán"
  if (product.price == null) return "Liên hệ"
  if (product.stock <= 0) return "Hết hàng"
  return "Đang bán"
}
