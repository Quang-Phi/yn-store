"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { categoryName } from "@/lib/catalog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  activeFilterCount,
  asList,
  clearFacets,
  formatDong,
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
      next.sale !== query.sale ||
      next.tu !== query.tu ||
      next.den !== query.den
    const applied = pool > 0 && filtered === 0 && query.nhom && sameGroup && filtersChanged ? { ...next, nhom: undefined } : next
    router.push(listingHref(pathname, { ...applied, page: undefined }), { scroll: false })
  }
  const from = shown === 0 ? 0 : (page - 1) * pageSize + 1
  const to = shown === 0 ? 0 : from + shown - 1

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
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
  if (query.loai) chips.push({ token: "loai", label: categoryName(query.loai), next: { ...query, loai: undefined, spec: undefined, brand: undefined } })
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
  for (const value of asList(query.gia)) {
    if (chips.some((chip) => chip.token === `gia:${value}`)) continue
    chips.push({ token: `gia:${value}`, label: "Khoảng giá", next: toggleFacet(query, "gia", value) })
  }
  if (query.tu) chips.push({ token: "tu", label: `Từ ${formatDong(Number(query.tu))}`, next: { ...query, tu: undefined } })
  if (query.den) chips.push({ token: "den", label: `Đến ${formatDong(Number(query.den))}`, next: { ...query, den: undefined } })
  if (chips.length === 0) return null
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Button key={chip.token} variant="outline" size="sm" className="rounded-full" onClick={() => onVisit(chip.next)}>
          {chip.label} ×
        </Button>
      ))}
      <Button variant="ghost" size="sm" onClick={() => onVisit({ ...clearFacets(query), loai: undefined })}>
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
  const [groupsOpenState, setGroupsOpenState] = useState<Record<string, boolean>>({})
  const groupsOpen = expanded.groups ?? false
  const selectedGroup = query.loai ?? query.nhom
  const shownGroups =
    groupsOpen || groups.length <= 6
      ? groups
      : groups.some((group, index) => group.slug === selectedGroup && index >= 6)
        ? [groups.find((group) => group.slug === selectedGroup)!, ...groups.filter((group) => group.slug !== selectedGroup).slice(0, 5)]
        : groups.slice(0, 6)
  const hasRows = groups.length > 0 || facets.length > 0 || (stock > 0 && stock < pool) || (sale > 0 && sale < pool)
  return (
    <div>
      <div className="mb-3 hidden items-center justify-between lg:flex">
        <p className="font-semibold">Bộ lọc</p>
        {activeFilterCount(query) > 0 || query.nhom || query.loai ? (
          <button
            type="button"
            className="text-sm text-primary hover:underline"
            onClick={() => onVisit({ ...clearFacets(query), nhom: undefined, loai: undefined })}
          >
            Xóa lọc
          </button>
        ) : null}
      </div>
      <div className="space-y-4 rounded-2xl border bg-card p-4">
        {empty && (query.nhom || query.loai) ? (
          <p className="text-sm leading-5 text-muted-foreground">Chọn nhóm đang có hàng, hoặc một lọc bên dưới.</p>
        ) : null}
        {groups.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">{groups.some((group) => group.param === "loai") ? "Danh mục" : "Nhóm"}</legend>
            {shownGroups.map((group) => {
              const param = group.param ?? "nhom"
              const on = query[param] === group.slug
              return (
                <CheckRow
                  key={group.slug}
                  label={group.title}
                  count={group.count}
                  checked={on}
                  onChange={() =>
                    onVisit(
                      param === "loai"
                        ? { ...query, loai: on ? undefined : group.slug, spec: undefined, brand: undefined }
                        : { ...query, nhom: on ? undefined : group.slug },
                    )
                  }
                />
              )
            })}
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
        {!hasRows ? <p className="text-sm text-muted-foreground">Chưa có tiêu chí để lọc.</p> : null}
        {facets.map((facet) => {
          const open = expanded[facet.id] ?? false
          const options = open ? facet.options : facet.options.slice(0, 6)
          const active = !facetIsAll(query, facet.id)
          const groupOpen = groupsOpenState[facet.id] ?? (active || facet.id === "gia" || facet.options.some((option) => option.count > 0))
          return (
            <details
              key={facet.id}
              {...(groupOpen ? { open: true } : {})}
              onToggle={(event) => {
                const next = event.currentTarget.open
                setGroupsOpenState((current) => (current[facet.id] === next ? current : { ...current, [facet.id]: next }))
              }}
              className="group border-t pt-3"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 leading-5">{facet.label}</span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 space-y-2">
                <CheckRow label="Tất cả" checked={facetIsAll(query, facet.id)} onChange={() => onVisit(clearOneFacet(query, facet.id))} />
                {options.map((option) => (
                  <CheckRow
                    key={option.value}
                    label={option.label}
                    count={option.count}
                    checked={isFacetOn(query, facet.id, option.value)}
                    onChange={() => onVisit(facet.id === "gia" ? { ...toggleFacet(query, facet.id, option.value), tu: undefined, den: undefined } : toggleFacet(query, facet.id, option.value))}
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
                {facet.id === "gia" ? <PriceRange query={query} onVisit={onVisit} /> : null}
              </div>
            </details>
          )
        })}
      </div>
    </div>
  )
}

function facetIsAll(query: ListingQuery, id: string) {
  if (id === "gia") return asList(query.gia).length === 0 && !query.tu && !query.den
  if (id === "brand") return asList(query.brand).length === 0
  return asList(query.spec).every((token) => token.slice(0, token.indexOf("|")) !== id)
}

function clearOneFacet(query: ListingQuery, id: string): ListingQuery {
  if (id === "brand") return { ...query, brand: undefined }
  if (id === "gia") return { ...query, gia: undefined, tu: undefined, den: undefined }
  const spec = asList(query.spec).filter((token) => token.slice(0, token.indexOf("|")) !== id)
  return { ...query, spec: spec.length > 0 ? spec : undefined }
}

function PriceRange({ query, onVisit }: { query: ListingQuery; onVisit: (query: ListingQuery) => void }) {
  return (
    <form
      key={`${query.tu ?? ""}-${query.den ?? ""}`}
      className="space-y-2 border-t border-dashed pt-2"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        let tu = dongFromMillion(data.get("tu"))
        let den = dongFromMillion(data.get("den"))
        if (tu && den && Number(tu) > Number(den)) {
          const swap = tu
          tu = den
          den = swap
        }
        onVisit({ ...query, gia: undefined, tu, den })
      }}
    >
      <p className="text-xs text-muted-foreground">Hoặc nhập khoảng giá (triệu)</p>
      <div className="flex gap-2">
        <input
          name="tu"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={millionInput(query.tu)}
          placeholder="Từ"
          aria-label="Giá từ, triệu đồng"
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm"
        />
        <input
          name="den"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={millionInput(query.den)}
          placeholder="Đến"
          aria-label="Giá đến, triệu đồng"
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm"
        />
      </div>
      <button type="submit" className="text-sm font-medium text-primary hover:underline">
        Áp dụng
      </button>
    </form>
  )
}

function dongFromMillion(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim().replace(",", ".")
  if (!text) return undefined
  const amount = Number(text)
  if (!Number.isFinite(amount) || amount <= 0) return undefined
  return String(Math.round(amount * 1_000_000))
}

function millionInput(value?: string) {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0) return ""
  const million = Math.round((amount / 1_000_000) * 10) / 10
  return Number.isInteger(million) ? String(million) : String(million).replace(".", ",")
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
      <span className={`min-w-0 flex-1 leading-5 ${count === 0 && !checked ? "text-muted-foreground" : ""}`}>{label}</span>
      {count != null ? <span className="text-xs text-muted-foreground">{count}</span> : null}
    </label>
  )
}
