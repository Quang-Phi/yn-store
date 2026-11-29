import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ShieldCheck, Truck, Wrench } from "lucide-react"

import { Button } from "@/components/ui/button"
import { shop } from "@/data/shop"
import { categoryName, findProduct, relatedProducts } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"
import { productFacts } from "@/lib/product-facts"
import { ProductGrid } from "@/modules/yn/product-card"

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
  const facts = productFacts(product)
  const contact = product.price == null
  const discount =
    product.compareAt && product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : null
  const related = relatedProducts(product.handle, product.category)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary hover:underline">
          Trang chủ
        </Link>
        <span className="px-1.5">/</span>
        <Link href={`/categories/${product.category}`} className="hover:text-primary hover:underline">
          {categoryName(product.category)}
        </Link>
      </p>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="relative aspect-square overflow-hidden rounded-3xl border bg-[#efeae3] shadow-sm">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{product.name}</h1>
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <div>
              Mã <span className="text-foreground">{facts.sku}</span>
            </div>
            <div>
              Hãng <span className="text-foreground">{facts.brand}</span>
            </div>
            <div>
              Bảo hành <span className="text-foreground">{facts.warranty}</span>
            </div>
            <div className="font-medium text-primary">{facts.availability}</div>
          </dl>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <p className="text-3xl font-semibold text-primary">
              {contact ? "Liên hệ" : formatVnd(product.price!)}
            </p>
            {product.compareAt && product.price ? (
              <p className="text-sm text-muted-foreground line-through">{formatVnd(product.compareAt)}</p>
            ) : null}
            {discount ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                -{discount}%
              </span>
            ) : null}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            {facts.highlights.map((fact) => (
              <div key={fact.label} className="rounded-2xl bg-muted px-3 py-2.5">
                <p className="text-xs text-muted-foreground">{fact.label}</p>
                <p className="mt-0.5 text-sm font-medium">{fact.value}</p>
              </div>
            ))}
          </div>

          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              Bảo hành tại cửa hàng theo thời hạn của mã hàng
            </li>
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-primary" />
              Giao và kiểm tra máy trước khi nhận
            </li>
            <li className="flex items-center gap-2">
              <Wrench className="size-4 text-primary" />
              Lắp ráp, cài đặt khi mua PC hoặc linh kiện kèm máy
            </li>
          </ul>

          {contact ? (
            <p className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm">
              Sản phẩm chưa có giá niêm yết. Gọi {shop.phoneDisplay} để hỏi hàng.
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

      <section className="mt-12">
        <h2 className="text-xl font-semibold tracking-tight">Thông số kỹ thuật</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{facts.summary}</p>
        <dl className="mt-4 overflow-hidden rounded-2xl border bg-card">
          {facts.specs.map((fact) => (
            <div
              key={fact.label}
              className="grid border-b last:border-b-0 sm:grid-cols-[220px_minmax(0,1fr)]"
            >
              <dt className="bg-muted/70 px-4 py-3 text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="px-4 py-3 text-sm">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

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
