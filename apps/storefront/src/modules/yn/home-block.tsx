"use client"

import { useState } from "react"
import Link from "next/link"

import { sampleProducts, type HomeTab } from "@/data/catalog"
import { ProductGrid } from "@/modules/yn/product-card"

const previewLimit = 8

export function HomeBlock({ title, tabs }: { title: string; tabs: HomeTab[] }) {
  const [active, setActive] = useState(0)
  const tab = tabs[active] ?? tabs[0]
  const matched = sampleProducts.filter((product) => {
    if (product.category !== tab.category) return false
    if (!tab.useCase) return true
    return product.useCase === tab.useCase
  })
  const products = matched.slice(0, previewLimit)

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {matched.length} sản phẩm mẫu
            {matched.length > previewLimit ? `, đang hiện ${previewLimit}` : ""}
          </p>
        </div>
        <Link
          href={tab.href}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Xem tất cả
        </Link>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setActive(index)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${
              index === active
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-foreground hover:border-primary/50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div key={tab.label} className="animate-in fade-in duration-300">
        <ProductGrid products={products} />
      </div>
    </section>
  )
}
