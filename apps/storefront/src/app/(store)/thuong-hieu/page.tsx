import type { Metadata } from "next"
import Link from "next/link"

import { listBrands } from "@/lib/brands"

export const metadata: Metadata = { title: "Thương hiệu" }

export default function BrandsPage() {
  const brands = listBrands()
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Thương hiệu</h1>
      <p className="mt-2 text-sm text-muted-foreground">Hãng lấy từ tên và thông số đang niêm yết.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <li key={brand.slug}>
            <Link href={`/thuong-hieu/${brand.slug}`} className="flex items-center justify-between rounded-2xl border bg-card px-4 py-3 shadow-sm hover:border-primary/40">
              <span className="font-medium">{brand.name}</span>
              <span className="text-sm text-muted-foreground">{brand.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
