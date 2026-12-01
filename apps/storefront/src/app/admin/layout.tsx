import { catalogProducts } from "@/data/catalog"
import { lowStockAt } from "@/lib/stock"
import { staffPasswordSet, staffSession } from "@/lib/staff-gate"
import { AdminNav } from "@/modules/yn/admin-nav"
import { StaffGate } from "@/modules/yn/admin/staff-gate"

export const instant = false

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const signedIn = await staffSession()
  if (!signedIn) {
    const ready = await staffPasswordSet()
    return <StaffGate mode={ready ? "login" : "setup"} />
  }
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
