import type { Metadata } from "next"

import { searchProducts } from "@/lib/catalog"
import { ProductCard } from "@/modules/yn/product-card"

export const metadata: Metadata = { title: "Tìm sản phẩm" }

export const instant = false

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const { search = "" } = await searchParams
  const query = search.trim()
  const products = query ? searchProducts(query) : []

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">
        {query ? `Kết quả cho “${query}”` : "Tìm sản phẩm"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {query
          ? `${products.length} sản phẩm mẫu khớp tên.`
          : "Nhập tên linh kiện hoặc mã vào ô tìm trên đầu trang."}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.handle} product={product} />
        ))}
      </div>
    </div>
  )
}
