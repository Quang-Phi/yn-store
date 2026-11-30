import { catalogProducts } from "@/data/catalog"
import { lowStockAt } from "@/lib/stock"
import { AdminNav } from "@/modules/yn/admin-nav"

export const instant = false

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const attention = catalogProducts.filter(
    (product) => !product.hidden && product.price != null && product.stock <= lowStockAt,
  ).length

  return (
    <div className="flex min-h-full flex-1 bg-background">
      <AdminNav attention={attention} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
