import Image from "next/image"
import Link from "next/link"

import type { SampleProduct } from "@/data/catalog"
import { formatVnd } from "@/lib/money"

export function ProductCard({ product }: { product: SampleProduct }) {
  const contact = product.price == null
  const discount =
    product.compareAt && product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : null

  return (
    <Link
      href={`/products/${product.handle}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_10px_30px_-18px_rgba(60,20,20,0.45)] transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_40px_-18px_rgba(140,30,30,0.45)]"
    >
      <div className="relative aspect-square overflow-hidden bg-[#efeae3]">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        {product.badge || discount ? (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
            {product.badge ?? `-${discount}%`}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="flex flex-wrap gap-1">
          {product.chips.slice(0, 3).map((chip) => (
            <span
              key={chip}
              className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
            >
              {chip}
            </span>
          ))}
        </div>
        <h3 className="mt-2 line-clamp-3 min-h-15 text-sm leading-5 font-medium group-hover:text-primary">
          {product.name}
        </h3>
        <div className="mt-auto pt-3">
          {contact ? (
            <p className="text-base font-semibold text-primary">Liên hệ</p>
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-2">
              <p className="text-base font-semibold text-primary">{formatVnd(product.price!)}</p>
              {product.compareAt ? (
                <p className="text-xs text-muted-foreground line-through">
                  {formatVnd(product.compareAt)}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

export function ProductGrid({ products }: { products: SampleProduct[] }) {
  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed bg-card/60 p-8 text-sm text-muted-foreground">
        Chưa có sản phẩm mẫu trong nhóm này.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <div
          key={product.handle}
          className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500"
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  )
}
