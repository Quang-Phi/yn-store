"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GitCompare } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { shop } from "@/data/shop"
import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { QtyStepper } from "@/modules/yn/qty-stepper"

export function BuyBox({ product }: { product: SampleProduct }) {
  const router = useRouter()
  const { add, setQty, compare, toggleCompare } = useCommerce()
  const [qty, setLocalQty] = useState(1)
  const [added, setAdded] = useState(false)
  const picked = compare.includes(product.handle)

  if (product.price == null) {
    return (
      <p className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm">
        Sản phẩm chưa có giá niêm yết. Gọi {shop.phoneDisplay} để hỏi hàng.
      </p>
    )
  }

  return (
    <div className="mt-6 space-y-3">
      <QtyStepper qty={qty} onChange={setLocalQty} />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() => {
            add(product.handle, qty)
            setAdded(true)
            window.setTimeout(() => setAdded(false), 1200)
          }}
        >
          {added ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setQty(product.handle, qty)
            router.push("/checkout")
          }}
        >
          Mua ngay
        </Button>
        <Button type="button" variant={picked ? "default" : "outline"} aria-pressed={picked} onClick={() => toggleCompare(product.handle)}>
          <GitCompare />
          {picked ? "Đang so sánh" : "So sánh"}
        </Button>
      </div>
    </div>
  )
}
