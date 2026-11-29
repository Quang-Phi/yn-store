import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { findDanhMuc } from "@/data/danh-muc"
import { categoryName, productsInCategory, sortProducts } from "@/lib/catalog"
import { ProductGrid } from "@/modules/yn/product-card"
import { SortSelect } from "@/modules/yn/sort-select"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ nhom?: string; sort?: string }>
}

export const instant = false

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const { nhom } = await searchParams
  const filter = nhom ? findDanhMuc(nhom) : undefined
  return { title: filter?.title ?? categoryName(slug) }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { nhom, sort = "featured" } = await searchParams
  const filter = nhom ? findDanhMuc(nhom) : undefined
  if (nhom && !filter) notFound()
  if (filter && filter.category !== slug) notFound()

  const title = filter?.title ?? categoryName(slug)
  let products = productsInCategory(slug)
  if (filter?.slug.includes("pc-gaming")) {
    products = products.filter((product) => product.useCase === "gaming")
  } else if (filter?.slug.includes("van-phong")) {
    products = products.filter((product) => product.useCase === "office")
  } else if (filter?.slug.includes("do-hoa")) {
    products = products.filter((product) => product.useCase === "creator")
  }
  products = sortProducts(products, sort)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {products.length === 0
              ? "Chưa có sản phẩm mẫu trong nhóm này. Danh sách đầy đủ sẽ lấy từ catalog Medusa."
              : `${products.length} sản phẩm mẫu. Bộ lọc thông số sẽ gắn khi có API.`}
          </p>
        </div>
        <SortSelect slug={slug} nhom={nhom} sort={sort} />
      </div>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </div>
  )
}
