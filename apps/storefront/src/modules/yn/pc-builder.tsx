"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PackageSearch, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState } from "@/modules/yn/empty-state"
import { Input } from "@/components/ui/input"
import { sampleProducts, type SampleProduct } from "@/data/catalog"
import { shop } from "@/data/shop"
import { findProduct } from "@/lib/catalog"
import { budgetShares, buildChecks, buildSlots, partNote, productsForSlot, reviewBuild, type BuildCheck, type BuildSlot } from "@/lib/build"
import { filtersForCategories } from "@/lib/catalog-types"
import {
  activeFilterCount,
  applyFilters,
  buildFacets,
  clearFacets,
  isFacetOn,
  toggleFacet,
  type ListingQuery,
} from "@/lib/filters"
import { formatVnd } from "@/lib/money"
import { useCommerce } from "@/modules/yn/commerce-provider"

const pickerSize = 6
const groups = [
  { title: "Lõi máy", hint: "CPU, main, RAM, card, ổ đĩa, nguồn, case và tản.", ids: ["cpu", "main", "ram", "vga", "ssd", "hdd", "psu", "case", "cool", "fan"] },
  { title: "Chỗ ngồi", hint: "Màn hình, bàn phím và chuột, thêm khi cần.", ids: ["monitor", "kb", "mouse"] },
]

function issueOwner(label: string) {
  if (label.startsWith("Socket")) return "main"
  if (label.startsWith("RAM")) return "ram"
  if (label === "Nguồn") return "psu"
  if (label.startsWith("Case")) return "case"
  if (label.startsWith("Nhân")) return "vga"
  if (label.startsWith("Tản")) return "cool"
  return null
}

function issuesOn(slotId: string, checks: BuildCheck[]) {
  return checks.filter((check) => check.tone !== "ok" && issueOwner(check.label) === slotId)
}

export function PcBuilder() {
  const router = useRouter()
  const { ready, build, setPart, clearBuild, add, openCart } = useCommerce()
  const [openSlot, setOpenSlot] = useState<string | null>(null)
  const [sentFor, setSentFor] = useState("")
  const [consult, setConsult] = useState(false)
  const parts = buildSlots.map((slot) => ({ slot, product: build[slot.id] ? findProduct(build[slot.id]!) ?? null : null }))
  const signature = parts.map((part) => part.product?.handle ?? "").join("|")
  const added = sentFor === signature && signature.replaceAll("|", "") !== ""
  const review = reviewBuild(parts)
  const checks = buildChecks(parts)
  const shares = budgetShares(parts)
  const chosenCount = parts.filter((part) => part.product).length
  const bad = checks.filter((check) => check.tone === "bad").length
  const passed = checks.filter((check) => check.tone === "ok").length
  const slot = buildSlots.find((item) => item.id === openSlot) ?? null
  const suggested = [
    sampleProducts.find((product) => product.category === "pc-ynstore" && product.useCase === "gaming" && product.price != null),
    sampleProducts.find((product) => product.category === "pc-ynstore" && product.useCase === "office" && product.price != null),
  ].flatMap((product) => (product ? [product] : []))

  function addBuild(toCart: boolean) {
    const handles = parts.flatMap((part) => (part.product ? [part.product.handle] : []))
    if (handles.length === 0) return
    if (sentFor !== signature) {
      for (const handle of handles) add(handle, 1)
      setSentFor(signature)
    }
    if (toCart) router.push("/cart")
    else openCart()
  }

  if (!ready) return null

  const clashes = checks.filter((check) => check.tone === "bad")
  const listed = checks.filter((check) => {
    if (check.tone === "ok") return false
    if (check.tone === "bad") return true
    return check.label === "Linh kiện bắt buộc" || check.label === "Nhân đồ họa"
  })
  const status =
    chosenCount === 0
      ? "Chưa có món nào trong cấu hình."
      : clashes.length > 0
        ? `${clashes.length} chỗ không lắp vừa.`
        : review.missing.length > 0
          ? "Còn thiếu món bắt buộc."
          : "Các món đã chọn lắp vừa với nhau."

  return (
    <>
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-[var(--site-header)] lg:max-h-[calc(100dvh-var(--site-header)-0.75rem)] lg:overflow-y-auto">
      <section className="overflow-hidden rounded-3xl border bg-card">
          <div className="p-5">
            <h1 className="text-2xl font-semibold tracking-tight">Xây dựng cấu hình PC</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              {chosenCount === 0
                ? "Chọn từng vị trí ở danh sách dưới. Socket, RAM, case và nguồn hiện ngay trên dòng bị lệch."
                : `${chosenCount} món đã chọn${review.recommended > 0 ? `. Máy khoảng ${review.draw}W, nguồn nên từ ${review.recommended}W.` : "."}`}
            </p>
            <p className="mt-5 text-3xl font-semibold text-primary">{formatVnd(review.total)}</p>
            <p className={`mt-2 max-w-xl text-sm leading-6 ${bad > 0 ? "text-primary" : "text-foreground"}`}>{status}</p>
            {listed.length > 0 ? (
              <ul className="mt-3 max-w-xl space-y-1 text-sm leading-6">
                {listed.map((issue) => (
                  <li key={issue.label} className={issue.tone === "bad" ? "text-primary" : "text-amber-800 dark:text-amber-200"}>
                    {issue.detail}
                  </li>
                ))}
              </ul>
            ) : chosenCount > 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">{passed} mục đã khớp.</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-4 border-t bg-muted/60 p-5">
            <div className="space-y-2">
              <Button type="button" className="w-full" disabled={review.total === 0} onClick={() => addBuild(false)}>
                {added ? "Đã thêm vào giỏ" : "Thêm cấu hình vào giỏ"}
              </Button>
              <Button type="button" variant="outline" className="w-full" disabled={review.total === 0} onClick={() => addBuild(true)}>
                Thêm và xem giỏ
              </Button>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
                <button type="button" className="text-muted-foreground hover:text-primary" onClick={() => { clearBuild(); setSentFor("") }}>
                  Xóa cấu hình
                </button>
                <button type="button" className="text-primary hover:underline" onClick={() => setConsult((open) => !open)}>
                  Nhờ cửa hàng xem lại
                </button>
              </div>
              {consult ? (
                <div className="flex flex-wrap gap-2 pt-1 text-sm">
                  <a className="rounded-full bg-background px-3 py-1.5 font-medium hover:text-primary" href={shop.zalo} target="_blank" rel="noreferrer">
                    Zalo
                  </a>
                  <a className="rounded-full bg-background px-3 py-1.5 font-medium hover:text-primary" href={shop.messenger} target="_blank" rel="noreferrer">
                    Messenger
                  </a>
                  <a className="rounded-full bg-background px-3 py-1.5 font-medium hover:text-primary" href={shop.phoneTel}>
                    Gọi {shop.phoneDisplay}
                  </a>
                </div>
              ) : null}
            </div>
            <div>
              <p className="text-sm font-medium">Tiền đang nằm ở đâu</p>
              {shares.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">Chưa có món nào để chia.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {shares.map((share) => (
                    <li key={share.id}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span>{share.name}</span>
                        <span className="text-muted-foreground">
                          {formatVnd(share.amount)} · {share.pct}%
                        </span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-background">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(share.pct, 2)}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
      </section>
      </aside>
      <div className="space-y-10">

      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="text-lg font-semibold tracking-tight">{group.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{group.hint}</p>
          <ol className="mt-3 overflow-hidden rounded-2xl border bg-card">
            {group.ids.map((id) => {
              const part = parts.find((item) => item.slot.id === id)
              if (!part) return null
              const index = parts.findIndex((item) => item.slot.id === id)
              const { slot: item, product } = part
              const notes = issuesOn(item.id, checks)
              return (
                <li key={item.id} className="border-b last:border-b-0">
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span className="w-5 shrink-0 text-sm text-muted-foreground">{index + 1}</span>
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                      <Image src={product?.image ?? item.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">{item.required ? "Bắt buộc" : "Tuỳ chọn"} · {item.name}</p>
                      <p className="truncate font-medium">{product?.name ?? "Chưa chọn"}</p>
                      <p className="text-sm text-primary">{product?.price != null ? formatVnd(product.price) : "—"}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button type="button" size="sm" variant={product ? "outline" : "default"} onClick={() => setOpenSlot(item.id)}>
                        {product ? "Đổi" : "Chọn"}
                      </Button>
                      {product ? (
                        <Button type="button" size="sm" variant="ghost" onClick={() => setPart(item.id, null)}>
                          Xóa
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  {notes.map((note) => (
                    <p
                      key={note.label}
                      className={`mx-4 mb-3 rounded-lg px-3 py-2 text-xs leading-5 ${note.tone === "bad" ? "bg-primary/10 text-primary" : "bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100"}`}
                    >
                      {note.detail}
                    </p>
                  ))}
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      {suggested.length > 0 ? (
        <section>
          <h2 className="text-lg font-semibold tracking-tight">Chưa muốn tự chọn</h2>
          <p className="mt-1 text-sm text-muted-foreground">Hai máy lắp sẵn để xem nếu dựng từng món chưa hợp.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {suggested.map((product) => (
              <Link key={product.handle} href={`/products/${product.handle}`} className="flex gap-3 rounded-2xl border bg-card p-3 hover:border-primary/40">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                  <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-medium">{product.name}</span>
                  <span className="mt-1 block text-sm font-semibold text-primary">{formatVnd(product.price ?? 0)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      </div>
    </div>

      {slot ? (
        <PartPicker
          slot={slot}
          selected={build[slot.id] ?? null}
          chosen={new Map(parts.flatMap((part) => (part.product ? [[part.slot.id, part.product] as const] : [])))}
          onClose={() => setOpenSlot(null)}
          onPick={(handle) => {
            setPart(slot.id, handle)
            setOpenSlot(null)
          }}
        />
      ) : null}
    </>
  )
}

function PartPicker({
  slot,
  selected,
  chosen,
  onClose,
  onPick,
}: {
  slot: BuildSlot
  selected: string | null
  chosen: Map<string, SampleProduct>
  onClose: () => void
  onPick: (handle: string) => void
}) {
  const [filters, setFilters] = useState<ListingQuery>({})
  const [text, setText] = useState("")
  const [onlyFit, setOnlyFit] = useState(false)
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])
  const catalog = useMemo(() => productsForSlot(slot), [slot])
  const facets = useMemo(() => buildFacets(catalog, filtersForCategories(slot.categories)), [catalog, slot.categories])
  const choices = applyFilters(catalog, filters)
    .filter((product) => {
      const words = fold(text).split(/\s+/).filter(Boolean)
      if (words.length === 0) return true
      const hay = fold(`${product.name} ${product.chips.join(" ")}`)
      return words.every((word) => hay.includes(word))
    })
    .map((product) => ({ product, note: partNote(slot.id, product, chosen) }))
    .filter((item) => (onlyFit ? !item.note : true))
    .sort((a, b) => {
      const left = a.product.price ?? 0
      const right = b.product.price ?? 0
      if (filters.sort === "price-asc") return left - right
      if (filters.sort === "price-desc") return right - left
      return 0
    })
  const pages = Math.max(1, Math.ceil(choices.length / pickerSize))
  const current = Math.min(page, pages)
  const visible = choices.slice((current - 1) * pickerSize, current * pickerSize)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  function refine(next: ListingQuery) {
    setFilters(next)
    setPage(1)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/45 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="part-picker-title"
        className="flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-background shadow-xl sm:h-[calc(100dvh-2rem)] sm:rounded-2xl sm:border"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b px-4 py-3">
          <h2 id="part-picker-title" className="text-lg font-semibold">
            {slot.name}
          </h2>
          <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-muted" aria-label="Đóng" onClick={onClose}>
            <X className="size-4" />
          </button>
        </header>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden overflow-y-auto border-r p-4 lg:block">
            <PickerFilters facets={facets} filters={filters} onChange={refine} expanded={expanded} setExpanded={setExpanded} />
          </aside>
          <div className="min-h-0 overflow-y-auto p-4">
            <details className="mb-4 rounded-2xl border bg-card p-3 lg:hidden">
              <summary className="cursor-pointer text-sm font-semibold">Bộ lọc{activeFilterCount(filters) > 0 ? ` (${activeFilterCount(filters)})` : ""}</summary>
              <div className="mt-3">
                <PickerFilters facets={facets} filters={filters} onChange={refine} expanded={expanded} setExpanded={setExpanded} />
              </div>
            </details>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-48 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={text}
                  className="pl-9"
                  placeholder="Tìm trong nhóm này"
                  aria-label="Tìm linh kiện"
                  onChange={(event) => {
                    setText(event.target.value)
                    setPage(1)
                  }}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Sắp xếp
                <select
                  value={filters.sort ?? "featured"}
                  className="h-9 rounded-full border bg-card px-3 text-sm text-foreground"
                  onChange={(event) => refine({ ...filters, sort: event.target.value === "featured" ? undefined : event.target.value })}
                >
                  <option value="featured">Mặc định</option>
                  <option value="price-asc">Giá thấp – cao</option>
                  <option value="price-desc">Giá cao – thấp</option>
                </select>
              </label>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={onlyFit}
                onChange={() => {
                  setOnlyFit((value) => !value)
                  setPage(1)
                }}
              />
              Chỉ hiện linh kiện tương thích
            </label>
            <p className="mt-3 text-sm text-muted-foreground">
              {choices.length === 0 ? "0 sản phẩm" : `Hiển thị ${(current - 1) * pickerSize + 1}–${Math.min(current * pickerSize, choices.length)} / ${choices.length} sản phẩm`}
            </p>
            {visible.length === 0 ? (
              <div className="mt-4">
                <EmptyState compact icon={PackageSearch} title="Không có linh kiện khớp" text="Bỏ bớt lọc hoặc tắt điều kiện tương thích." />
              </div>
            ) : (
              <ul className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-3">
                {visible.map(({ product, note }) => {
                  const discount =
                    product.compareAt && product.price ? Math.round((1 - product.price / product.compareAt) * 100) : null
                  const currentPick = selected === product.handle
                  return (
                    <li key={product.handle} className={`flex flex-col rounded-2xl border bg-card p-3 ${note ? "border-primary/40" : ""}`}>
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#efeae3]">
                        <Image src={product.image} alt="" fill sizes="220px" className="object-cover" />
                        {discount ? (
                          <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                            Giảm {discount}%
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 line-clamp-3 min-h-15 text-sm leading-5 font-medium">{product.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{product.chips.slice(0, 3).join(" · ")}</p>
                      <p className="mt-2 text-base font-semibold text-primary">{formatVnd(product.price ?? 0)}</p>
                      {product.compareAt && product.price && product.compareAt > product.price ? (
                        <p className="text-xs text-muted-foreground line-through">{formatVnd(product.compareAt)}</p>
                      ) : null}
                      {note ? <p className="mt-1 text-xs font-medium text-primary">{note}</p> : null}
                      <Button type="button" className="mt-3 w-full" variant={currentPick ? "outline" : "default"} onClick={() => onPick(product.handle)}>
                        {currentPick ? "Đang dùng" : "Chọn"}
                      </Button>
                      <Link href={`/products/${product.handle}`} target="_blank" className="mt-2 text-center text-sm text-primary hover:underline">
                        Xem chi tiết
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
            {pages > 1 ? (
              <div className="mt-4 flex items-center justify-center gap-2">
                <Button type="button" size="sm" variant="outline" disabled={current <= 1} onClick={() => setPage(current - 1)}>
                  Trước
                </Button>
                <span className="text-sm text-muted-foreground">
                  {current} / {pages}
                </span>
                <Button type="button" size="sm" variant="outline" disabled={current >= pages} onClick={() => setPage(current + 1)}>
                  Sau
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function PickerFilters({
  facets,
  filters,
  onChange,
  expanded,
  setExpanded,
}: {
  facets: ReturnType<typeof buildFacets>
  filters: ListingQuery
  onChange: (next: ListingQuery) => void
  expanded: Record<string, boolean>
  setExpanded: (value: Record<string, boolean>) => void
}) {
  const count = activeFilterCount(filters)
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold">Bộ lọc</p>
        {count > 0 ? (
          <button type="button" className="text-sm text-primary hover:underline" onClick={() => onChange(clearFacets(filters))}>
            Xóa lọc
          </button>
        ) : null}
      </div>
      <div className="space-y-4">
        {facets.map((facet) => {
          const open = expanded[facet.id] ?? false
          const options = open ? facet.options : facet.options.slice(0, 6)
          return (
            <fieldset key={facet.id} className="space-y-2">
              <legend className="text-sm font-semibold">{facet.label}</legend>
              {options.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={isFacetOn(filters, facet.id, option.value)}
                    onChange={() => onChange(toggleFacet(filters, facet.id, option.value))}
                  />
                  <span className="min-w-0 flex-1">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.count}</span>
                </label>
              ))}
              {facet.options.length > 6 ? (
                <button
                  type="button"
                  className="text-sm text-primary hover:underline"
                  onClick={() => setExpanded({ ...expanded, [facet.id]: !open })}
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

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
}
