"use client"

import { useEffect, useState, type ComponentProps, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { GitCompare, Headset } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { shop } from "@/data/shop"
import { giftLabel } from "@/lib/gifts"
import { canPurchase } from "@/lib/stock"
import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { QtyStepper } from "@/modules/yn/qty-stepper"

export function BuyBox({ product }: { product: SampleProduct }) {
  const router = useRouter()
  const { add, setQty, lines, compare, toggleCompare, openCart } = useCommerce()
  const [consult, setConsult] = useState(false)
  const [qty, setLocalQty] = useState(1)
  const picked = compare.includes(product.handle)
  const current = lines.find((line) => line.handle === product.handle)
  const inCart = current != null
  const gift = giftLabel(product)

  useEffect(() => {
    if (current) setLocalQty(current.qty)
  }, [current])

  function put(qtyToSave: number) {
    if (!inCart) add(product.handle, qtyToSave)
    else setQty(product.handle, qtyToSave)
  }

  const purchasable = product.price != null && canPurchase(product)

  return (
    <div className="mt-6 space-y-3">
      {product.price == null ? (
        <p className="rounded-2xl bg-muted px-4 py-3 text-sm">
          Sản phẩm chưa có giá niêm yết. Gọi {shop.phoneDisplay} để hỏi hàng.
        </p>
      ) : null}
      {gift && purchasable ? <p className="text-sm">Quà kèm: {gift}. Cửa hàng xác nhận khi soạn hàng.</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        {product.price != null && !canPurchase(product) ? (
          <Button type="button" disabled>
            Tạm hết hàng
          </Button>
        ) : null}
        {purchasable ? (
          <>
            <QtyStepper qty={qty} onChange={setLocalQty} />
            <Button
              type="button"
              onClick={() => {
                put(qty)
                openCart(product.handle)
              }}
            >
              {inCart && qty === current?.qty ? "Đã thêm vào giỏ" : inCart ? "Cập nhật giỏ" : "Thêm vào giỏ"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                put(qty)
                router.push("/checkout")
              }}
            >
              Mua ngay
            </Button>
            <IconAction
              label={picked ? "Đang so sánh" : "So sánh"}
              variant={picked ? "default" : "outline"}
              aria-pressed={picked}
              onClick={() => toggleCompare(product.handle)}
            >
              <GitCompare />
            </IconAction>
          </>
        ) : null}
        <IconAction label="Tư vấn ngay" aria-expanded={consult} onClick={() => setConsult((open) => !open)}>
          <Headset />
        </IconAction>
      </div>
      {consult ? (
        <div className="grid gap-2 rounded-2xl border bg-card p-3 text-sm sm:grid-cols-3">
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
      {purchasable ? (
        <p className="text-xs leading-5 text-muted-foreground">Thêm vào giỏ mở giỏ bên. Mua ngay đi tới thanh toán.</p>
      ) : null}
    </div>
  )
}

function IconAction({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & ComponentProps<typeof Button>) {
  return (
    <span className="group/tip relative inline-flex">
      <Button type="button" size="icon" variant="outline" aria-label={label} {...props}>
        {children}
      </Button>
      <span
        aria-hidden
        className="pointer-events-none absolute top-[calc(100%+6px)] left-1/2 z-30 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 shadow-md transition-opacity group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
      >
        {label}
      </span>
    </span>
  )
}
