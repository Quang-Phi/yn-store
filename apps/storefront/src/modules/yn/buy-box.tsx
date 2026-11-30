"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GitCompare, Headset } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { shop } from "@/data/shop"
import { canPurchase } from "@/lib/stock"
import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"

export function BuyBox({ product }: { product: SampleProduct }) {
  const router = useRouter()
  const { add, lines, compare, toggleCompare } = useCommerce()
  const [consult, setConsult] = useState(false)
  const picked = compare.includes(product.handle)
  const inCart = lines.some((line) => line.handle === product.handle)

  function ensureCart() {
    if (!inCart) add(product.handle, 1)
  }

  return (
    <div className="mt-6 space-y-3">
      {product.price == null ? (
        <p className="rounded-2xl bg-muted px-4 py-3 text-sm">
          Sản phẩm chưa có giá niêm yết. Gọi {shop.phoneDisplay} để hỏi hàng.
        </p>
      ) : !canPurchase(product) ? (
        <Button type="button" disabled>
          Tạm hết hàng
        </Button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => {
              if (inCart) {
                router.push("/cart")
                return
              }
              ensureCart()
            }}
          >
            {inCart ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              ensureCart()
              router.push("/cart")
            }}
          >
            Mua ngay
          </Button>
          <Button type="button" variant={picked ? "default" : "outline"} aria-pressed={picked} onClick={() => toggleCompare(product.handle)}>
            <GitCompare />
            {picked ? "Đang so sánh" : "So sánh"}
          </Button>
        </div>
      )}
      <Button type="button" variant="outline" onClick={() => setConsult((open) => !open)}>
        <Headset />
        Tư vấn ngay
      </Button>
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
      <p className="text-xs leading-5 text-muted-foreground">Số lượng chỉnh trong giỏ sau khi thêm.</p>
    </div>
  )
}
