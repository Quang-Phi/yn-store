import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, PackageSearch } from "lucide-react"

import type { SampleProduct } from "@/data/catalog"
import { formatVnd } from "@/lib/money"
import { EmptyState } from "@/modules/yn/empty-state"
import { ProductActions } from "@/modules/yn/product-actions"
import { SpecChip } from "@/modules/yn/spec-chip"

export function ProductCard({ product }: { product: SampleProduct }) {
  const contact = product.price == null
  const discount =
    product.compareAt && product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : null

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_10px_30px_-18px_rgba(60,20,20,0.45)] transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_40px_-18px_rgba(140,30,30,0.45)]">
      <Link href={`/products/${product.handle}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-[#efeae3]">
          <Image
            src={product.image}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover"
          />
          {product.price != null && product.stock <= 0 ? (
            <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-zinc-950/80 px-2 py-0.5 text-[11px] font-semibold text-white">
              Tạm hết hàng
            </span>
          ) : null}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex translate-y-full items-center justify-between border-t-2 border-primary bg-zinc-950/92 px-3 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition duration-500 ease-out group-hover:translate-y-0 motion-reduce:transition-none">
            <span>Xem chi tiết</span>
            <ArrowUpRight className="size-3.5" />
          </span>
          {product.badge || discount ? (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
              {product.badge ?? `-${discount}%`}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-3 pb-0">
          <div className="flex flex-wrap gap-1">
            {product.chips.slice(0, 3).map((chip) => (
              <SpecChip key={chip} text={chip} />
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
                  <p className="text-xs text-muted-foreground line-through">{formatVnd(product.compareAt)}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <ProductActions product={product} />
      </div>
    </article>
  )
}

export function ProductGrid({ products }: { products: SampleProduct[] }) {
  if (products.length === 0) {
    return (
      <EmptyState icon={PackageSearch} title="Không có sản phẩm phù hợp" text="Thử một từ khóa khác, hoặc chọn danh mục bên cạnh." />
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
