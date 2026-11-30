import type { Metadata } from "next"

import { readShopSettings } from "@/lib/settings"
import { ShopForm } from "@/modules/yn/admin/shop-form"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Cửa hàng" }
export const instant = false

export default async function ShopAdminPage() {
  const settings = await readShopSettings()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Cửa hàng" text="Tên, điện thoại, email, địa chỉ và giờ mở cửa dùng ở header, chân trang và nút tư vấn." />
      <ShopForm initial={settings} />
    </div>
  )
}
