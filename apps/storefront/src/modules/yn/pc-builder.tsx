"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MessageCircle, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sampleProducts, type SampleProduct } from "@/data/catalog"
import { shop } from "@/data/shop"
import { findProduct } from "@/lib/catalog"
import { budgetShares, buildChecks, buildSlots, partNote, productsForSlot, reviewBuild, type BuildSlot } from "@/lib/build"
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

const shareColors = ["#b42318", "#c2410c", "#9a3412", "#b45309", "#7f1d1d", "#a16207", "#44403c", "#78716c", "#be123c", "#57534e"]
const pickerSize = 6

export function PcBuilder() {
  const router = useRouter()
  const { ready, build, setPart, clearBuild, add } = useCommerce()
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
  }

  if (!ready) return <p className="mt-6 text-sm text-muted-foreground">Đang mở cấu hình...</p>

  const status =
    chosenCount === 0 ? "Chưa có cấu hình" : bad > 0 ? "Có lỗi tương thích" : review.missing.length > 0 ? "Chưa đủ linh kiện bắt buộc" : "Các món đã chọn khớp nhau"

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Tạm tính · {chosenCount} nhóm linh kiện</p>
          <p className="mt-1 text-2xl font-semibold text-primary">{formatVnd(review.total)}</p>
          {review.recommended > 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Ước tính tiêu thụ khoảng {review.draw}W.</p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Chọn linh kiện để có tạm tính.</p>
          )}
        </article>
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Tương thích</p>
          <p className={`mt-1 font-semibold ${bad > 0 ? "text-primary" : ""}`}>{status}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {passed} mục đạt · {bad} lỗi
          </p>
        </article>
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Phân bổ ngân sách</p>
          <ShareBar shares={shares} />
          <p className="mt-2 text-sm text-muted-foreground">
            {shares[0] ? `${shares[0].name} chiếm ${shares[0].pct}%` : "Chưa có linh kiện để chia."}
          </p>
        </article>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ol className="space-y-3">
          {parts.map(({ slot: item, product }, index) => (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                <Image src={product?.image ?? item.image} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                  {index + 1}. {item.required ? "Bắt buộc" : "Tuỳ chọn"}
                </p>
                <p className="truncate font-medium">{product?.name ?? item.name}</p>
                <p className="text-sm text-primary">{product?.price != null ? formatVnd(product.price) : "Chưa chọn"}</p>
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
            </li>
          ))}
        </ol>

        <aside className="space-y-4 lg:sticky lg:top-[var(--site-header)]">
          <div className="rounded-2xl border bg-card p-4 shadow-sm">
            <Button type="button" className="w-full" disabled={review.total === 0} onClick={() => addBuild(false)}>
              {added ? "Đã thêm vào giỏ" : "Thêm cấu hình vào giỏ"}
            </Button>
            <Button type="button" variant="outline" className="mt-2 w-full" disabled={review.total === 0} onClick={() => addBuild(true)}>
              Thêm và xem giỏ
            </Button>
            {bad > 0 ? <p className="mt-3 text-xs leading-5 text-muted-foreground">Cấu hình đang có lỗi tương thích. Vẫn thêm được vào giỏ.</p> : null}
            <button type="button" className="mt-3 text-sm text-muted-foreground hover:text-primary" onClick={() => { clearBuild(); setSentFor("") }}>
              Xóa cấu hình
            </button>
          </div>

          <div className="rounded-2xl border bg-card p-4">
            <h2 className="font-semibold">Kiểm tra cấu hình</h2>
            <p className="mt-1 text-xs text-muted-foreground">Hiện cả mục đạt, không chỉ báo lỗi.</p>
            <ul className="mt-3 space-y-3">
              {checks.map((check) => (
                <li key={check.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2 text-sm">
                  <span className="text-muted-foreground">{check.label}</span>
                  <span className={check.tone === "bad" ? "font-medium text-primary" : check.tone === "wait" ? "text-amber-800" : ""}>
                    {check.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-card p-4">
            <h2 className="font-semibold">Phân bổ ngân sách</h2>
            <div className="mt-4">
              <BudgetDonut shares={shares} />
            </div>
            {shares.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Chưa có linh kiện để chia.</p>
            ) : (
              <ul className="mt-4 space-y-1.5 text-sm">
                {shares.map((share, index) => (
                  <li key={share.id} className="flex items-center gap-2">
                    <span className="size-2.5 rounded-sm" style={{ background: shareColors[index % shareColors.length] }} />
                    <span className="min-w-0 flex-1 truncate">{share.name}</span>
                    <span className="text-muted-foreground">{share.pct}%</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <section className="rounded-2xl border bg-card px-4 py-8 text-center">
        <MessageCircle className="mx-auto size-8 text-primary" />
        <h2 className="mt-3 text-lg font-semibold">Bạn cần tư vấn về cấu hình?</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Nhân viên xem lại socket, nguồn và ngân sách trước khi chốt.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => setConsult((open) => !open)}>
          Liên hệ tư vấn viên
        </Button>
        {consult ? (
          <div className="mx-auto mt-4 grid max-w-lg gap-2 text-sm sm:grid-cols-3">
            <a className="rounded-xl bg-muted px-3 py-2 font-medium hover:text-primary" href={shop.zalo} target="_blank" rel="noreferrer">
              Chat Zalo
            </a>
            <a className="rounded-xl bg-muted px-3 py-2 font-medium hover:text-primary" href={shop.messenger} target="_blank" rel="noreferrer">
              Messenger
            </a>
            <a className="rounded-xl bg-muted px-3 py-2 font-medium hover:text-primary" href={shop.phoneTel}>
              Gọi {shop.phoneDisplay}
            </a>
          </div>
        ) : null}
      </section>

      {suggested.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold tracking-tight">PC lắp sẵn</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {suggested.map((product) => (
              <Link key={product.handle} href={`/products/${product.handle}`} className="flex gap-3 rounded-2xl border bg-card p-3 hover:border-primary/40">
                <span className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                  <Image src={product.image} alt="" fill sizes="96px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium">{product.name}</span>
                  <span className="mt-2 block text-lg font-semibold text-primary">{formatVnd(product.price ?? 0)}</span>
                  <span className="mt-1 block text-sm text-primary">Xem chi tiết</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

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
    </div>
  )
}

function ShareBar({ shares }: { shares: { id: string; pct: number }[] }) {
  if (shares.length === 0) return <div className="mt-3 h-2 rounded-full bg-muted" />
  return (
    <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted">
      {shares.map((share, index) => (
        <div key={share.id} style={{ width: `${share.pct}%`, background: shareColors[index % shareColors.length] }} />
      ))}
    </div>
  )
}

function BudgetDonut({ shares }: { shares: { id: string; pct: number }[] }) {
  if (shares.length === 0) return <div className="mx-auto size-40 rounded-full border border-dashed" />
  const stops = shares.reduce<{ cursor: number; stops: string[] }>(
    (state, share, index) => {
      const next = state.cursor + share.pct
      return {
        cursor: next,
        stops: [...state.stops, `${shareColors[index % shareColors.length]} ${state.cursor}% ${next}%`],
      }
    },
    { cursor: 0, stops: [] },
  ).stops
  return (
    <div className="mx-auto grid size-40 place-items-center rounded-full" style={{ background: `conic-gradient(${stops.join(", ")})` }}>
      <div className="size-24 rounded-full bg-card" />
    </div>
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
  const facets = useMemo(() => buildFacets(catalog), [catalog])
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
              <p className="mt-4 rounded-2xl border border-dashed p-8 text-sm text-muted-foreground">Không có linh kiện khớp bộ lọc.</p>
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
