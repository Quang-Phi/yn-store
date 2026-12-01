"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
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
  pageSize,
  toggleFacet,
  type Facet,
  type ListingGroup,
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
  groups,
  shown,
  filtered,
  pool,
  page,
  pages,
  stock,
  sale,
  children,
}: {
  pathname: string
  query: ListingQuery
  facets: Facet[]
  groups: ListingGroup[]
  shown: number
  filtered: number
  pool: number
  page: number
  pages: number
  stock: number
  sale: number
  children: ReactNode
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const count = activeFilterCount(query)
  const visit = (next: ListingQuery) => {
    const sameGroup = next.nhom === query.nhom
    const filtersChanged =
      !sameList(next.brand, query.brand) ||
      !sameList(next.gia, query.gia) ||
      !sameList(next.spec, query.spec) ||
      next.stock !== query.stock ||
      next.sale !== query.sale
    const applied = pool > 0 && filtered === 0 && query.nhom && sameGroup && filtersChanged ? { ...next, nhom: undefined } : next
    router.push(listingHref(pathname, { ...applied, page: undefined }), { scroll: false })
  }
  const from = shown === 0 ? 0 : (page - 1) * pageSize + 1
  const to = shown === 0 ? 0 : from + shown - 1

  return (
    <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <div className="hidden lg:block">
        <div className="sticky top-[var(--site-header)] z-20 max-h-[calc(100dvh-var(--site-header)-0.75rem)] overflow-y-auto pr-1">
          <FilterPanel
            query={query}
            facets={facets}
            groups={groups}
            stock={stock}
            sale={sale}
            pool={pool}
            empty={filtered === 0}
            onVisit={visit}
          />
        </div>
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
                <FilterPanel
                  query={query}
                  facets={facets}
                  groups={groups}
                  stock={stock}
                  sale={sale}
                  pool={pool}
                  empty={filtered === 0}
                  onVisit={visit}
                />
                <Button className="mt-4 w-full" onClick={() => setOpen(false)}>
                  Xem {filtered} sản phẩm
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <p className="text-sm text-muted-foreground">
            {filtered === 0 ? "0 sản phẩm" : `Hiển thị ${from}–${to} / ${filtered} sản phẩm`}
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
        <Pager pathname={pathname} query={query} page={page} pages={pages} />
      </div>
    </div>
  )
}

function Pager({
  pathname,
  query,
  page,
  pages,
}: {
  pathname: string
  query: ListingQuery
  page: number
  pages: number
}) {
  if (pages <= 1) return null
  const href = (next: number) => listingHref(pathname, { ...query, page: next <= 1 ? undefined : String(next) })
  const marks = [...new Set([1, pages, page - 1, page, page + 1])].filter((item) => item >= 1 && item <= pages).sort((a, b) => a - b)
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-2" aria-label="Phân trang">
      <PageLink href={page > 1 ? href(page - 1) : undefined}>Trước</PageLink>
      {marks.map((mark, index) => (
        <span key={mark} className="contents">
          {index > 0 && mark - marks[index - 1] > 1 ? <span className="px-1 text-muted-foreground">…</span> : null}
          <PageLink href={href(mark)} current={mark === page}>
            {mark}
          </PageLink>
        </span>
      ))}
      <PageLink href={page < pages ? href(page + 1) : undefined}>Sau</PageLink>
    </nav>
  )
}

function PageLink({ href, current, children }: { href?: string; current?: boolean; children: ReactNode }) {
  const className = `inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm ${
    current ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40"
  }`
  if (!href || current) {
    return (
      <span className={`${className} ${href ? "" : "opacity-40"}`} aria-current={current ? "page" : undefined}>
        {children}
      </span>
    )
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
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

function sameList(left: string | string[] | undefined, right: string | string[] | undefined) {
  const a = asList(left).slice().sort()
  const b = asList(right).slice().sort()
  return a.length === b.length && a.every((item, index) => item === b[index])
}

function FilterPanel({
  query,
  facets,
  groups,
  stock,
  sale,
  pool,
  empty,
  onVisit,
}: {
  query: ListingQuery
  facets: Facet[]
  groups: ListingGroup[]
  stock: number
  sale: number
  pool: number
  empty: boolean
  onVisit: (query: ListingQuery) => void
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const groupsOpen = expanded.groups ?? false
  const shownGroups =
    groupsOpen || groups.length <= 6
      ? groups
      : groups.some((group, index) => group.slug === query.nhom && index >= 6)
        ? [groups.find((group) => group.slug === query.nhom)!, ...groups.filter((group) => group.slug !== query.nhom).slice(0, 5)]
        : groups.slice(0, 6)
  const hasRows = groups.length > 0 || facets.length > 0 || (stock > 0 && stock < pool) || (sale > 0 && sale < pool)
  return (
    <div>
      <div className="mb-3 hidden items-center justify-between lg:flex">
        <p className="font-semibold">Bộ lọc</p>
        {activeFilterCount(query) > 0 || query.nhom ? (
          <button
            type="button"
            className="text-sm text-primary hover:underline"
            onClick={() => onVisit({ ...clearFacets(query), nhom: undefined })}
          >
            Xóa lọc
          </button>
        ) : null}
      </div>
      <div className="space-y-4 rounded-2xl border bg-card p-4">
        {empty && query.nhom ? (
          <p className="text-sm leading-5 text-muted-foreground">Chọn nhóm đang có hàng, hoặc một lọc bên dưới.</p>
        ) : null}
        {groups.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Nhóm</legend>
            {shownGroups.map((group) => (
              <CheckRow
                key={group.slug}
                label={group.title}
                count={group.count}
                checked={query.nhom === group.slug}
                onChange={() => onVisit({ ...query, nhom: query.nhom === group.slug ? undefined : group.slug })}
              />
            ))}
            {groups.length > 6 ? (
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setExpanded((current) => ({ ...current, groups: !groupsOpen }))}
              >
                {groupsOpen ? "Thu gọn" : `Xem thêm ${groups.length - shownGroups.length}`}
              </button>
            ) : null}
          </fieldset>
        ) : null}
        {stock > 0 && stock < pool ? (
          <CheckRow label="Còn hàng" checked={query.stock === "1"} onChange={() => onVisit({ ...query, stock: query.stock === "1" ? undefined : "1" })} />
        ) : null}
        {sale > 0 && sale < pool ? (
          <CheckRow label="Đang giảm giá" checked={query.sale === "1"} onChange={() => onVisit({ ...query, sale: query.sale === "1" ? undefined : "1" })} />
        ) : null}
        {!hasRows ? <p className="text-sm text-muted-foreground">Danh mục này chưa có tiêu chí để lọc.</p> : null}
        {facets.map((facet) => {
          const open = expanded[facet.id] ?? false
          const options = open ? facet.options : facet.options.slice(0, 6)
          return (
            <fieldset key={facet.id} className="space-y-2 border-t pt-3">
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
