"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { findProduct } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"
import { productFacts } from "@/lib/product-facts"
import { useCommerce } from "@/modules/yn/commerce-provider"

export function CompareView() {
  const router = useRouter()
  const { ready, compare, lines, toggleCompare, clearCompare, add } = useCommerce()
  function buy(handle: string) {
    if (!lines.some((line) => line.handle === handle)) add(handle, 1)
    router.push("/cart")
  }
  const products = compare.flatMap((handle) => {
    const product = findProduct(handle)
    return product ? [product] : []
  })
  const labels = [...new Set(products.flatMap((product) => productFacts(product).specs.map((fact) => fact.label)))]

  if (!ready) return <p className="mt-6 text-sm text-muted-foreground">Đang mở danh sách so sánh...</p>
  if (products.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border bg-card p-6">
        <p className="font-medium">Chưa chọn sản phẩm để so sánh</p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Mở một danh mục, bấm biểu tượng so sánh trên sản phẩm cùng loại. Tối đa 3 sản phẩm.
        </p>
        <Button className="mt-4" nativeButton={false} render={<Link href="/categories/vga-nvidia" />}>
          Xem card đồ họa
        </Button>
      </div>
    )
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-36 p-3 text-left font-medium text-muted-foreground">
              <button type="button" className="text-primary hover:underline" onClick={clearCompare}>
                Xóa hết
              </button>
            </th>
            {products.map((product) => (
              <th key={product.handle} className="min-w-48 p-3 text-left align-top font-medium">
                <div className="relative">
                  <button type="button" aria-label={`Bỏ ${product.name}`} className="absolute top-0 right-0 text-muted-foreground" onClick={() => toggleCompare(product.handle)}>
                    <X className="size-4" />
                  </button>
                  <Link href={`/products/${product.handle}`} className="relative block aspect-square overflow-hidden rounded-xl bg-[#efeae3]">
                    <Image src={product.image} alt="" fill sizes="220px" className="object-cover" />
                  </Link>
                  <Link href={`/products/${product.handle}`} className="mt-2 line-clamp-3 block hover:text-primary">
                    {product.name}
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t">
            <th className="p-3 text-left font-medium text-muted-foreground">Giá</th>
            {products.map((product) => (
              <td key={product.handle} className="p-3 font-semibold text-primary">
                {product.price == null ? "Liên hệ" : formatVnd(product.price)}
              </td>
            ))}
          </tr>
          <tr className="border-t">
            <th className="p-3 text-left font-medium text-muted-foreground">Tình trạng</th>
            {products.map((product) => (
              <td key={product.handle} className={`p-3 font-medium ${product.price != null && product.stock > 0 ? "text-primary" : "text-muted-foreground"}`}>
                {product.price == null || product.stock <= 0 ? "Tạm hết hàng" : "Còn hàng"}
              </td>
            ))}
          </tr>
          <tr className="border-t">
            <th className="p-3 text-left font-medium text-muted-foreground">Mua</th>
            {products.map((product) => (
              <td key={product.handle} className="p-3">
                {product.price == null || product.stock <= 0 ? (
                  <Button type="button" size="sm" className="w-full" disabled>
                    Tạm hết hàng
                  </Button>
                ) : (
                  <Button type="button" size="sm" className="w-full" onClick={() => buy(product.handle)}>
                    Mua ngay
                  </Button>
                )}
                <Link href={`/products/${product.handle}`} className="mt-2 block text-center text-sm text-primary hover:underline">
                  Xem chi tiết
                </Link>
              </td>
            ))}
          </tr>
          {labels.map((label) => (
            <tr key={label} className="border-t">
              <th className="p-3 text-left font-medium text-muted-foreground">{label}</th>
              {products.map((product) => (
                <td key={product.handle} className="p-3">
                  {productFacts(product).specs.find((fact) => fact.label === label)?.value ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CompareDock() {
  const { compare, notice, clearCompare } = useCommerce()
  const products = compare.flatMap((handle) => {
    const product = findProduct(handle)
    return product ? [product] : []
  })
  if (!notice && products.length === 0) return null
  if (products.length === 0) {
    return <p className="fixed bottom-20 left-4 z-30 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground shadow-lg">{notice}</p>
  }
  return (
    <>
      <div className="h-16" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 shadow-[0_-10px_30px_-18px_rgba(40,10,10,0.45)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
          <div className="flex min-w-0 flex-1 gap-2">
            {products.map((product) => (
              <span key={product.handle} className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                <Image src={product.image} alt="" fill sizes="40px" className="object-cover" />
              </span>
            ))}
          </div>
          {notice ? <p className="hidden text-sm text-primary sm:block">{notice}</p> : null}
          <Button size="sm" nativeButton={false} render={<Link href="/so-sanh" />}>
            So sánh ({products.length})
          </Button>
          <button type="button" className="px-1 text-xs text-muted-foreground hover:text-primary" onClick={clearCompare}>
            Xóa
          </button>
        </div>
      </div>
    </>
  )
}
