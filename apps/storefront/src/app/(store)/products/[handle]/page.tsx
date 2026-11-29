import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Button } from "@/components/ui/button"
import { categoryName, findProduct, relatedProducts } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"
import { ProductGrid } from "@/modules/yn/product-card"
import { SpecChip } from "@/modules/yn/spec-chip"

type Props = { params: Promise<{ handle: string }> }

export const instant = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const product = findProduct(handle)
  return { title: product?.name ?? "Sản phẩm" }
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params
  const product = findProduct(handle)
  if (!product) notFound()
  const contact = product.price == null
  const related = relatedProducts(product.handle, product.category)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="relative aspect-square overflow-hidden rounded-3xl border bg-[#efeae3] shadow-sm">
          <Image
            src={product.image}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href={`/categories/${product.category}`} className="hover:text-primary hover:underline">
              {categoryName(product.category)}
            </Link>
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {product.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-semibold text-primary">
              {contact ? "Liên hệ" : formatVnd(product.price!)}
            </p>
            {product.compareAt && product.price ? (
              <p className="text-sm text-muted-foreground line-through">
                {formatVnd(product.compareAt)}
              </p>
            ) : null}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {product.chips.map((chip) => (
              <SpecChip key={chip} text={chip} className="px-2.5 py-1.5 text-sm" />
            ))}
          </div>
          <p className="mt-6 text-sm leading-6 text-muted-foreground">
            Ảnh và giá trên trang này là dữ liệu mẫu để xem bố cục. Mô tả đầy đủ, gallery và
            biến thể sẽ lấy từ catalog khi nối Medusa.
          </p>
          {contact ? (
            <p className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm">
              Sản phẩm chưa có giá. Gọi 0901 437 001 để hỏi hàng.
            </p>
          ) : (
            <div className="mt-6 flex flex-wrap gap-2">
              <Button nativeButton={false} render={<Link href="/cart" />}>
                Thêm vào giỏ
              </Button>
              <Button nativeButton={false} variant="outline" render={<Link href="/cart" />}>
                Mua ngay
              </Button>
            </div>
          )}
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Cùng danh mục</h2>
          <div className="mt-4">
            <ProductGrid products={related} />
          </div>
        </section>
      ) : null}
    </div>
  )
}
