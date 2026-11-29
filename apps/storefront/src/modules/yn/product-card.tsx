import Link from "next/link"

import type { SampleProduct } from "@/data/catalog"
import { formatVnd } from "@/lib/money"
import { Badge } from "@/components/ui/badge"

export function ProductCard({ product }: { product: SampleProduct }) {
  return (
    <Link
      href={`/products/${product.handle}`}
      className="flex h-full flex-col rounded-xl border bg-card p-3 transition-colors hover:border-primary"
    >
      <div className="flex aspect-[4/3] items-end rounded-lg bg-muted p-3">
        <span className="text-xs font-medium text-muted-foreground">
          {product.chips[0]}
        </span>
      </div>
      <h3 className="mt-3 line-clamp-2 min-h-10 text-sm font-medium">
        {product.name}
      </h3>
      <div className="mt-2 flex flex-wrap gap-1">
        {product.chips.slice(0, 3).map((chip) => (
          <Badge key={chip} variant="secondary">
            {chip}
          </Badge>
        ))}
      </div>
      <p className="mt-auto pt-3 text-base font-semibold text-primary">
        {product.price == null ? "Liên hệ" : formatVnd(product.price)}
      </p>
    </Link>
  )
}
