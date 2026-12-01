import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PackageSearch, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { findDanhMuc } from "@/data/danh-muc"
import { categoryName, sortProducts } from "@/lib/catalog"
import { withSellable } from "@/lib/sale-engine"
import { listProducts, pageOf, readListingQuery, slicePage } from "@/lib/filters"
import { EmptyState } from "@/modules/yn/empty-state"
import { ListingControls } from "@/modules/yn/listing-controls"
import { ProductGrid } from "@/modules/yn/product-card"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export const instant = false

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const { nhom } = await searchParams
  const group = typeof nhom === "string" ? findDanhMuc(nhom) : undefined
  return { title: group?.title ?? categoryName(slug) }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const raw = await searchParams
  const query = readListingQuery(raw)
  const group = query.nhom ? findDanhMuc(query.nhom) : undefined
  if (query.nhom && !group) notFound()
  if (group && group.category !== slug) notFound()

  const title = group?.title ?? categoryName(slug)
  const result = listProducts(slug, query)
  const sorted = sortProducts(result.products, query.sort ?? "featured")
  const paged = slicePage(sorted, pageOf(query))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary hover:underline">
          Trang chủ
        </Link>
        <span className="px-1.5">/</span>
        {title}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
      <div className="mt-6">
        <ListingControls
          pathname={`/categories/${slug}`}
          query={query}
          facets={result.facets}
          groups={result.groups}
          shown={paged.items.length}
          filtered={sorted.length}
          pool={result.pool}
          page={paged.page}
          pages={paged.pages}
          stock={result.meta.stock}
          sale={result.meta.sale}
        >
          {sorted.length === 0 ? (
            result.total === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="Nhóm này chưa có hàng"
                text={`${title} chưa có sản phẩm đang bán. Chọn nhóm khác trong bộ lọc, hoặc xem cả danh mục.`}
                action={
                  <Button nativeButton={false} render={<Link href={`/categories/${slug}`} />}>
                    Xem {categoryName(slug)}
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={SlidersHorizontal}
                title="Không có sản phẩm khớp"
                text="Bỏ bớt điều kiện trong bộ lọc để thấy hàng còn lại của nhóm này."
              />
            )
          ) : (
            <ProductGrid products={await withSellable(paged.items)} />
          )}
        </ListingControls>
      </div>
    </div>
  )
}
