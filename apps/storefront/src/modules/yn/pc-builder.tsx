"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { findProduct } from "@/lib/catalog"
import { buildSlots, partNote, productsForSlot, reviewBuild } from "@/lib/build"
import { formatVnd } from "@/lib/money"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"

export function PcBuilder() {
  const router = useRouter()
  const { ready, build, setPart, clearBuild, add } = useCommerce()
  const [openSlot, setOpenSlot] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [sentFor, setSentFor] = useState("")
  const parts = buildSlots.map((slot) => ({ slot, product: build[slot.id] ? findProduct(build[slot.id]!) ?? null : null }))
  const signature = parts.map((part) => part.product?.handle ?? "").join("|")
  const added = sentFor === signature && signature.replaceAll("|", "") !== ""
  const review = reviewBuild(parts)
  const chosen = new Map(parts.flatMap((part) => (part.product ? [[part.slot.id, part.product] as const] : [])))
  const slot = buildSlots.find((item) => item.id === openSlot) ?? null
  const choices = slot
    ? productsForSlot(slot)
        .filter((product) => product.name.toLowerCase().includes(query.trim().toLowerCase()))
        .map((product) => ({ product, note: partNote(slot.id, product, chosen) }))
        .sort((a, b) => Number(Boolean(a.note)) - Number(Boolean(b.note)) || (a.product.price ?? 0) - (b.product.price ?? 0))
    : []

  function addBuild(checkout: boolean) {
    const handles = parts.flatMap((part) => (part.product ? [part.product.handle] : []))
    if (handles.length === 0) return
    if (sentFor !== signature) {
      for (const handle of handles) add(handle, 1)
      setSentFor(signature)
    }
    if (checkout) router.push("/checkout")
  }

  if (!ready) return <p className="mt-6 text-sm text-muted-foreground">Đang mở cấu hình...</p>

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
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
              <Button type="button" size="sm" variant={product ? "outline" : "default"} onClick={() => { setQuery(""); setOpenSlot(item.id) }}>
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
      <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-24">
        <p className="text-sm text-muted-foreground">Tổng cấu hình</p>
        <p className="mt-1 text-2xl font-semibold text-primary">{formatVnd(review.total)}</p>
        {review.recommended > 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Ước tính tiêu thụ khoảng {review.draw}W. Nguồn nên từ {review.recommended}W.
          </p>
        ) : null}
        {review.missing.length > 0 ? (
          <p className="mt-3 text-sm">Còn thiếu: {review.missing.join(", ")}.</p>
        ) : (
          <p className="mt-3 text-sm text-primary">Đã đủ các món bắt buộc.</p>
        )}
        {review.warnings.length > 0 ? (
          <ul className="mt-3 space-y-1 rounded-xl bg-primary/10 p-3 text-sm">
            {review.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}
        <Button type="button" className="mt-4 w-full" disabled={review.total === 0} onClick={() => addBuild(false)}>
          {added ? "Đã thêm vào giỏ" : "Thêm cấu hình vào giỏ"}
        </Button>
        <Button type="button" variant="outline" className="mt-2 w-full" disabled={review.total === 0} onClick={() => addBuild(true)}>
          Thêm và thanh toán
        </Button>
        <button type="button" className="mt-3 text-sm text-muted-foreground hover:text-primary" onClick={() => { clearBuild(); setSentFor("") }}>
          Xóa cấu hình
        </button>
      </aside>
      <Sheet open={slot != null} onOpenChange={(next) => { if (!next) setOpenSlot(null) }}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{slot ? `Chọn ${slot.name}` : "Chọn linh kiện"}</SheetTitle>
          </SheetHeader>
          <div className="space-y-3 px-4 pb-6">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Lọc theo tên" aria-label="Lọc linh kiện" />
            {choices.length === 0 ? <p className="text-sm text-muted-foreground">Không có linh kiện khớp.</p> : null}
            <ul className="space-y-2">
              {choices.map(({ product, note }) => (
                <li key={product.handle} className="flex gap-2 rounded-xl border p-2">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                    <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-medium">{product.name}</span>
                    <span className="block text-sm text-primary">{formatVnd(product.price ?? 0)}</span>
                    {note ? <span className="block text-xs text-primary">{note}</span> : null}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant={build[slot?.id ?? ""] === product.handle ? "default" : "outline"}
                    onClick={() => {
                      if (slot) setPart(slot.id, product.handle)
                      setOpenSlot(null)
                    }}
                  >
                    Chọn
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
