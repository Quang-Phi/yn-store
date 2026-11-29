import type { Metadata } from "next"

import { sortProducts } from "@/lib/catalog"
import { listProducts, pageOf, readListingQuery, slicePage } from "@/lib/filters"
import { ListingControls } from "@/modules/yn/listing-controls"
import { ProductGrid } from "@/modules/yn/product-card"

export const metadata: Metadata = { title: "Tìm sản phẩm" }

export const instant = false

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = readListingQuery(await searchParams)
  const text = query.search?.trim() ?? ""
  const result = text ? listProducts(null, query) : null
  const sorted = result ? sortProducts(result.products, query.sort ?? "featured") : []
  const paged = slicePage(sorted, pageOf(query))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        {text ? `Kết quả cho “${text}”` : "Tìm sản phẩm"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {text
          ? result && result.total > 0
            ? "Lọc thêm theo hãng, giá và thông số của nhóm vừa tìm."
            : "Không thấy sản phẩm khớp từ khóa."
          : "Nhập tên linh kiện hoặc mã vào ô tìm trên đầu trang."}
      </p>
      {result && result.total > 0 ? (
        <div className="mt-6">
          <ListingControls
            pathname="/products"
            query={query}
            facets={result.facets}
            shown={paged.items.length}
            filtered={sorted.length}
            total={result.total}
            page={paged.page}
            pages={paged.pages}
            stock={result.meta.stock}
            sale={result.meta.sale}
          >
            {sorted.length === 0 ? (
              <p className="rounded-2xl border border-dashed bg-card/60 p-8 text-sm text-muted-foreground">
                Không có sản phẩm khớp bộ lọc. Hãy bỏ bớt điều kiện.
              </p>
            ) : (
              <ProductGrid products={paged.items} />
            )}
          </ListingControls>
        </div>
      ) : null}
    </div>
  )
}
