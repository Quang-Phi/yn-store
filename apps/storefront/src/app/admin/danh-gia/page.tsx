import type { Metadata } from "next"

import { allReviews } from "@/lib/review-store"
import { ReviewBoard } from "@/modules/yn/admin/review-board"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Đánh giá" }
export const instant = false

export default async function ReviewAdminPage() {
  const rows = await allReviews()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Đánh giá"
        text="Khách gửi đánh giá ở trang sản phẩm. Bản chờ xem chưa hiện ra cửa hàng. Bấm Hiện để khách đọc được."
      />
      <ReviewBoard initial={rows} />
    </div>
  )
}
