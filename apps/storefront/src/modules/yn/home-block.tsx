"use client"

import { useState } from "react"
import Link from "next/link"

import { sampleProducts, type HomeTab } from "@/data/catalog"
import { ProductCard } from "@/modules/yn/product-card"
import { Button } from "@/components/ui/button"

export function HomeBlock({
  title,
  tabs,
}: {
  title: string
  tabs: HomeTab[]
}) {
  const [active, setActive] = useState(0)
  const tab = tabs[active] ?? tabs[0]
  const products = sampleProducts.filter((product) => {
    if (product.category !== tab.category) return false
    if (!tab.useCase) return true
    return product.useCase === tab.useCase
  })

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Button nativeButton={false} variant="outline" render={<Link href={tab.href} />}>
          Xem tất cả
        </Button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item, index) => (
          <Button
            key={item.label}
            type="button"
            variant={index === active ? "default" : "outline"}
            onClick={() => setActive(index)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          Chưa có sản phẩm mẫu cho tab này.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.handle} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
