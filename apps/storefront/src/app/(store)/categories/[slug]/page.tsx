import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { findDanhMuc } from "@/data/danh-muc"
import { categoryName, productsInCategory } from "@/lib/catalog"
import { ProductCard } from "@/modules/yn/product-card"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ nhom?: string }>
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
  const { nhom } = await searchParams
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {products.length === 0
          ? "Chưa có sản phẩm mẫu trong nhóm này. Danh sách đầy đủ sẽ lấy từ catalog Medusa."
          : `${products.length} sản phẩm mẫu. Bộ lọc giá và thông số sẽ gắn khi có API.`}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.handle} product={product} />
        ))}
      </div>
    </div>
  )
}
