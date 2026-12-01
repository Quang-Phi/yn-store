"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ShoppingBag, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sampleProducts } from "@/data/catalog"
import { findProduct } from "@/lib/catalog"
import { applyPromo, promoHint, type PromoRule } from "@/lib/checkout-policy"
import { giftLabel } from "@/lib/gifts"
import { formatVnd } from "@/lib/money"
import { stockSnapshot } from "@/lib/order-actions"
import { productFacts } from "@/lib/product-facts"
import { useCommerce, type CartLine } from "@/modules/yn/commerce-provider"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"
import { ProductGrid } from "@/modules/yn/product-card"
import { QtyStepper } from "@/modules/yn/qty-stepper"

const promoKey = "ynstore.promo"

export function CartView({ initial = [], promos }: { initial?: CartLine[]; promos?: PromoRule[] }) {
  const { ready, lines, setQty, setSelected, setAllSelected, remove } = useCommerce()
  const source = ready ? lines : initial
  const items = source.flatMap((line) => {
    const product = findProduct(line.handle)
    return product && product.price != null ? [{ line, product, price: product.price }] : []
  })
  const chosen = items.filter((item) => item.line.selected)
  const listPrice = chosen.reduce(
    (sum, item) => sum + (item.product.compareAt && item.product.compareAt > item.price ? item.product.compareAt : item.price) * item.line.qty,
    0,
  )
  const payable = chosen.reduce((sum, item) => sum + item.price * item.line.qty, 0)
  const discount = listPrice - payable
  const allSelected = items.length > 0 && items.every((item) => item.line.selected)
  const someSelected = items.some((item) => item.line.selected)
  const selectAll = useRef<HTMLInputElement>(null)
  const [live, setLive] = useState<Record<string, number>>({})
  const handles = source.map((line) => line.handle).join("|")
  const [promo, setPromo] = useState("")
  const [promoInput, setPromoInput] = useState("")
  useEffect(() => {
    const saved = sessionStorage.getItem(promoKey) ?? ""
    setPromo(saved)
    setPromoInput(saved)
  }, [])
  useEffect(() => {
    const list = handles.split("|").filter(Boolean)
    if (list.length === 0) return
    let cancel = false
    stockSnapshot(list)
      .then((rows) => {
        if (cancel) return
        const next: Record<string, number> = {}
        for (const row of rows) next[row.handle] = row.available
        setLive(next)
      })
      .catch(() => undefined)
    return () => {
      cancel = true
    }
  }, [handles])
  const suggestions = sampleProducts
    .filter((product) => product.price != null && product.stock > 0 && !source.some((line) => line.handle === product.handle))
    .slice(0, 4)

  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = someSelected && !allSelected
  }, [someSelected, allSelected])

  const offer = applyPromo(promo, payable, 0, promos)
  const codeOff = offer?.discount ?? 0
  const promoInvalid = promo.trim().length > 0 && !offer

  return (
    <>
      <CheckoutSteps current={0} />
      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
          <p className="text-lg font-medium">Giỏ hàng của bạn đang trống</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Thêm linh kiện hoặc PC từ danh mục. Số lượng chỉnh trong giỏ, và giỏ được giữ trên trình duyệt này.
          </p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/" />}>
            Tiếp tục xem hàng
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <span className="grid size-8 place-items-center rounded-lg border text-primary">
                <ShoppingBag className="size-4" />
              </span>
              <h2 className="font-semibold">Giỏ hàng</h2>
            </div>
            <label className="flex items-center gap-3 border-b px-4 py-3 text-sm sm:hidden">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={allSelected}
                onChange={() => setAllSelected(!allSelected)}
              />
              Tất cả sản phẩm ({items.length})
            </label>
            <div className="hidden items-center gap-3 border-b px-4 py-3 text-sm text-muted-foreground sm:grid sm:grid-cols-[minmax(0,1fr)_7.5rem_13rem]">
              <label className="flex items-center gap-3">
                <input
                  ref={selectAll}
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={allSelected}
                  onChange={() => setAllSelected(!allSelected)}
                />
                Tất cả sản phẩm ({items.length})
              </label>
              <span className="text-right">Đơn giá</span>
              <span className="text-center">Số lượng</span>
            </div>
            <ul>
              {items.map(({ line, product, price }) => {
                const facts = productFacts(product)
                const available = live[line.handle] ?? product.stock
                return (
                  <li
                    key={line.handle}
                    className="grid gap-3 border-b px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_7.5rem_13rem] sm:items-center"
                  >
                    <div className="flex min-w-0 gap-3">
                      <input
                        type="checkbox"
                        className="mt-6 size-4 shrink-0 accent-primary sm:mt-0"
                        checked={line.selected}
                        aria-label={`Chọn ${product.name}`}
                        onChange={() => setSelected(line.handle, !line.selected)}
                      />
                      <Link href={`/products/${product.handle}`} className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#efeae3] sm:size-20">
                        <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                      </Link>
                      <div className="min-w-0">
                        <Link href={`/products/${product.handle}`} className="line-clamp-2 text-sm font-medium hover:text-primary">
                          {product.name}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">Bảo hành {facts.warranty}</p>
                        {giftLabel(product) ? <p className="mt-1 text-xs text-muted-foreground">Quà kèm: {giftLabel(product)}</p> : null}
                        {available <= 5 ? (
                          <p className="mt-1 text-xs text-muted-foreground">Còn {available}</p>
                        ) : null}
                      </div>
                    </div>
                    <div className="text-right sm:pr-1">
                      <p className="text-sm font-semibold text-primary">{formatVnd(price)}</p>
                      {product.compareAt && product.compareAt > price ? (
                        <p className="text-xs text-muted-foreground line-through">{formatVnd(product.compareAt)}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <QtyStepper
                        qty={line.qty}
                        max={Math.max(line.qty, available)}
                        onChange={(qty) => setQty(line.handle, Math.min(qty, Math.max(available, 1)))}
                      />
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground hover:text-primary"
                        aria-label={`Xóa ${product.name}`}
                        onClick={() => remove(line.handle)}
                      >
                        <Trash2 className="size-3.5" />
                        Xóa
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
          <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-[var(--site-header)]">
            <h2 className="font-semibold">Chi tiết thanh toán</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <Row label="Tổng giá sản phẩm" value={formatVnd(listPrice)} />
              <Row label="Giảm giá sản phẩm" value={discount > 0 ? `-${formatVnd(discount)}` : formatVnd(0)} accent={discount > 0} />
              {promo.trim() && offer ? (
                <Row label="Mã giảm" value={codeOff > 0 ? `-${formatVnd(codeOff)}` : offer.label} accent={codeOff > 0 || offer.fee === 0} />
              ) : null}
              <Row label="Phí vận chuyển" value="Tính khi nhập địa chỉ" />
              <div className="flex items-baseline justify-between gap-3 border-t pt-3">
                <dt className="font-medium">Tổng tiền thanh toán</dt>
                <dd className="text-lg font-semibold text-primary">{formatVnd(Math.max(0, payable - codeOff))}</dd>
              </div>
            </dl>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                const next = promoInput.trim().toUpperCase()
                setPromo(next)
                setPromoInput(next)
                if (next) sessionStorage.setItem(promoKey, next)
                else sessionStorage.removeItem(promoKey)
              }}
            >
              <Input value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="Mã giảm" aria-label="Mã giảm" className="h-10" />
              <Button type="submit" variant="outline">Áp dụng</Button>
            </form>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{promoHint(promos ?? [])}</p>
            {promoInvalid ? <p className="mt-1 text-xs text-destructive">Mã này không dùng được.</p> : null}
            {chosen.length < items.length ? (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Tạm tính theo {chosen.length} sản phẩm đã chọn.
              </p>
            ) : null}
            {payable === 0 ? (
              <Button type="button" className="mt-4 w-full" disabled>
                Tiếp theo
              </Button>
            ) : (
              <Button className="mt-4 w-full" nativeButton={false} render={<Link href="/checkout" />}>
                Tiếp theo
              </Button>
            )}
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Nhấn «Tiếp theo» là đồng ý với{" "}
              <Link href="/pages/chinh-sach-thanh-toan" className="text-primary hover:underline">
                chính sách thanh toán
              </Link>{" "}
              và{" "}
              <Link href="/pages/chinh-sach-van-chuyen" className="text-primary hover:underline">
                vận chuyển
              </Link>
              .
            </p>
          </aside>
        </div>
      )}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">Có thể bạn cần</h2>
        <div className="mt-4">
          <ProductGrid products={suggestions} />
        </div>
      </section>
    </>
  )
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={accent ? "font-medium text-primary" : "font-medium"}>{value}</dd>
    </div>
  )
}
