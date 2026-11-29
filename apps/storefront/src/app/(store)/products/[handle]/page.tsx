import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { findProduct, categoryName } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"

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

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
      <div className="flex aspect-square items-end rounded-2xl bg-muted p-6">
        <span className="text-sm text-muted-foreground">{product.chips.join(" · ")}</span>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href={`/categories/${product.category}`} className="hover:underline">
            {categoryName(product.category)}
          </Link>
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{product.name}</h1>
        <p className="mt-4 text-2xl font-semibold text-primary">
          {contact ? "Liên hệ" : formatVnd(product.price!)}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {product.chips.map((chip) => (
            <Badge key={chip} variant="secondary">
              {chip}
            </Badge>
          ))}
        </div>
        <p className="mt-6 text-sm leading-6 text-muted-foreground">
          Mô tả chi tiết sẽ render từ nội dung sản phẩm khi nhập catalog. Ảnh gallery và chọn
          biến thể gắn cùng lúc với API sản phẩm.
        </p>
        {contact ? (
          <p className="mt-6 text-sm">Sản phẩm chưa có giá. Gọi 0901 437 001 để hỏi hàng.</p>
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
  )
}
