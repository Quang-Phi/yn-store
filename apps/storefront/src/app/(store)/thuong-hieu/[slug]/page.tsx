import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { listBrands, productsForBrand } from "@/lib/brands"
import { ProductGrid } from "@/modules/yn/product-card"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return listBrands().map((brand) => ({ slug: brand.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const name = listBrands().find((brand) => brand.slug === slug)?.name
  return { title: name ?? "Thương hiệu" }
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params
  const brand = listBrands().find((item) => item.slug === slug)
  if (!brand) notFound()
  const products = productsForBrand(slug)
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm text-muted-foreground">
        <Link href="/thuong-hieu" className="hover:text-primary hover:underline">Thương hiệu</Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{brand.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{products.length} sản phẩm đang niêm yết.</p>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </div>
  )
}
