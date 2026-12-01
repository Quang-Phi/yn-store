import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { adminProducts } from "@/modules/yn/admin/model"
import { ProductTable } from "@/modules/yn/admin/product-table"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Sản phẩm" }
export const instant = false

export default function ProductsAdminPage() {
  const products = adminProducts()

  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Sản phẩm" text="Tên, giá, nhóm, tình trạng hàng, ghi chú và trạng thái bán của từng mã. Tồn chỉnh nhanh ở mục Tồn kho.">
        <Button nativeButton={false} render={<Link href="/admin/hang-hoa/moi" />}>
          Thêm hàng
        </Button>
      </AdminHeader>
      <ProductTable products={products} />
    </div>
  )
}
