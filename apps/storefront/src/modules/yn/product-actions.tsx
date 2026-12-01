"use client"

import { Check, GitCompare, ShoppingCart } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { canPurchase } from "@/lib/stock"
import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"

export function ProductActions({ product }: { product: SampleProduct }) {
  const { add, lines, compare, toggleCompare, openCart } = useCommerce()
  const picked = compare.includes(product.handle)
  const inCart = lines.some((line) => line.handle === product.handle)
  const contact = product.price == null
  const out = !canPurchase(product) && !contact

  return (
    <div className="mt-3 flex gap-2">
      {contact ? (
        <p className="text-sm font-medium text-primary">Gọi để hỏi hàng</p>
      ) : out ? (
        <Button type="button" size="sm" className="!h-auto min-h-7 flex-1" disabled>
          Tạm hết hàng
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          className="!h-auto min-h-7 flex-1 !whitespace-normal px-2 text-center"
          onClick={() => {
            if (!inCart) add(product.handle, 1)
            openCart(product.handle)
          }}
        >
          {inCart ? <Check /> : <ShoppingCart />}
          {inCart ? "Đã thêm vào giỏ" : "Thêm giỏ"}
        </Button>
      )}
      <Button
        type="button"
        size="icon-sm"
        variant={picked ? "default" : "outline"}
        aria-pressed={picked}
        aria-label={picked ? "Bỏ khỏi so sánh" : "Thêm vào so sánh"}
        onClick={() => toggleCompare(product.handle)}
      >
        <GitCompare />
      </Button>
    </div>
  )
}
