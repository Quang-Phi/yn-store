"use client"

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  activeFilterCount,
  asList,
  clearFacets,
  isFacetOn,
  listingHref,
  toggleFacet,
  type Facet,
  type ListingQuery,
} from "@/lib/filters"

const sorts = [
  ["featured", "Nổi bật"],
  ["price-asc", "Giá tăng dần"],
  ["price-desc", "Giá giảm dần"],
  ["name", "Tên A–Z"],
] as const

export function ListingControls({
  pathname,
  query,
  facets,
  shown,
  total,
  stock,
  sale,
  children,
}: {
  pathname: string
  query: ListingQuery
  facets: Facet[]
  shown: number
  total: number
  stock: number
  sale: number
  children: ReactNode
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const count = activeFilterCount(query)
  const visit = (next: ListingQuery) => router.push(listingHref(pathname, next), { scroll: false })

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <div className="hidden lg:block">
        <FilterPanel query={query} facets={facets} stock={stock} sale={sale} total={total} onVisit={visit} />
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="outline" className="lg:hidden" />}>
              <SlidersHorizontal />
              Bộ lọc{count > 0 ? ` (${count})` : ""}
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Bộ lọc</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-6">
                <FilterPanel query={query} facets={facets} stock={stock} sale={sale} total={total} onVisit={visit} />
                <Button className="mt-4 w-full" onClick={() => setOpen(false)}>
                  Xem {shown} sản phẩm
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <p className="text-sm text-muted-foreground">
            {shown === total ? `${total} sản phẩm` : `${shown} / ${total} sản phẩm`}
          </p>
          <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
            Sắp xếp
            <select
              value={sorts.some(([value]) => value === query.sort) ? query.sort : "featured"}
              className="h-9 rounded-full border bg-card px-3 text-sm text-foreground"
              onChange={(event) => {
                const sort = event.target.value === "featured" ? undefined : event.target.value
                visit({ ...query, sort })
              }}
            >
              {sorts.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ActiveChips query={query} facets={facets} onVisit={visit} />
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

function ActiveChips({
  query,
  facets,
  onVisit,
}: {
  query: ListingQuery
  facets: Facet[]
  onVisit: (query: ListingQuery) => void
}) {
  const chips: { token: string; label: string; next: ListingQuery }[] = []
  if (query.stock === "1") chips.push({ token: "stock", label: "Còn hàng", next: { ...query, stock: undefined } })
  if (query.sale === "1") chips.push({ token: "sale", label: "Đang giảm giá", next: { ...query, sale: undefined } })
  for (const facet of facets) {
    for (const option of facet.options) {
      if (!isFacetOn(query, facet.id, option.value)) continue
      chips.push({
        token: `${facet.id}:${option.value}`,
        label: option.label,
        next: toggleFacet(query, facet.id, option.value),
      })
    }
  }
  for (const brand of asList(query.brand)) {
    if (chips.some((chip) => chip.token === `brand:${brand}`)) continue
    chips.push({ token: `brand:${brand}`, label: brand, next: toggleFacet(query, "brand", brand) })
  }
  if (chips.length === 0) return null
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Button key={chip.token} variant="outline" size="sm" className="rounded-full" onClick={() => onVisit(chip.next)}>
          {chip.label} ×
        </Button>
      ))}
      <Button variant="ghost" size="sm" onClick={() => onVisit(clearFacets(query))}>
        Xóa lọc
      </Button>
    </div>
  )
}

function FilterPanel({
  query,
  facets,
  stock,
  sale,
  total,
  onVisit,
}: {
  query: ListingQuery
  facets: Facet[]
  stock: number
  sale: number
  total: number
  onVisit: (query: ListingQuery) => void
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  return (
    <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
      <div className="mb-3 hidden items-center justify-between lg:flex">
        <p className="font-semibold">Bộ lọc</p>
        {activeFilterCount(query) > 0 ? (
          <button type="button" className="text-sm text-primary hover:underline" onClick={() => onVisit(clearFacets(query))}>
            Xóa lọc
          </button>
        ) : null}
      </div>
      <div className="space-y-4 rounded-2xl border bg-card p-4">
        {stock > 0 && stock < total ? (
          <CheckRow label="Còn hàng" checked={query.stock === "1"} onChange={() => onVisit({ ...query, stock: query.stock === "1" ? undefined : "1" })} />
        ) : null}
        {sale > 0 && sale < total ? (
          <CheckRow label="Đang giảm giá" checked={query.sale === "1"} onChange={() => onVisit({ ...query, sale: query.sale === "1" ? undefined : "1" })} />
        ) : null}
        {facets.map((facet) => {
          const open = expanded[facet.id] ?? false
          const options = open ? facet.options : facet.options.slice(0, 6)
          return (
            <fieldset key={facet.id} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <legend className="text-sm font-semibold">{facet.label}</legend>
              {options.map((option) => (
                <CheckRow
                  key={option.value}
                  label={option.label}
                  count={option.count}
                  checked={isFacetOn(query, facet.id, option.value)}
                  onChange={() => onVisit(toggleFacet(query, facet.id, option.value))}
                />
              ))}
              {facet.options.length > 6 ? (
                <button
                  type="button"
                  className="text-sm text-primary hover:underline"
                  onClick={() => setExpanded((current) => ({ ...current, [facet.id]: !open }))}
                >
                  {open ? "Thu gọn" : `Xem thêm ${facet.options.length - 6}`}
                </button>
              ) : null}
            </fieldset>
          )
        })}
      </div>
    </div>
  )
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string
  count?: number
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 accent-primary" checked={checked} onChange={onChange} />
      <span className="min-w-0 flex-1">{label}</span>
      {count != null ? <span className="text-xs text-muted-foreground">{count}</span> : null}
    </label>
  )
}
