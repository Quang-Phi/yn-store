import type { Metadata } from "next"

import { readPromosFile } from "@/lib/promo-store"
import { PromoForm } from "@/modules/yn/admin/promo-form"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Khuyến mãi" }
export const instant = false

export default async function PromoAdminPage() {
  const rules = await readPromosFile()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Khuyến mãi"
        text="Mã khách nhập ở giỏ và ở bước giao nhận. Tắt Đang mở để ngừng một mã mà không xóa. Phần trăm 0 là không giảm tiền hàng. Trần 0 nghĩa là không giới hạn số tiền giảm."
      />
      <PromoForm initial={rules} />
    </div>
  )
}
