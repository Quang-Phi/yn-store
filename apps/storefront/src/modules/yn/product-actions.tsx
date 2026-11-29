"use client"

import { useState } from "react"
import { GitCompare, ShoppingCart } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"

export function ProductActions({ product }: { product: SampleProduct }) {
  const { add, compare, toggleCompare } = useCommerce()
  const [added, setAdded] = useState(false)
  const picked = compare.includes(product.handle)
  const contact = product.price == null

  return (
    <div className="mt-3 flex gap-2">
      {contact ? (
        <p className="text-sm font-medium text-primary">Gọi để hỏi hàng</p>
      ) : (
        <Button
          type="button"
          size="sm"
          className="flex-1"
          onClick={() => {
            add(product.handle, 1)
            setAdded(true)
            window.setTimeout(() => setAdded(false), 1200)
          }}
        >
          <ShoppingCart />
          {added ? "Đã thêm" : "Thêm giỏ"}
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
