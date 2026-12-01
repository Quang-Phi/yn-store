import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { readHeroSlides } from "@/lib/hero-store"
import { BannerForm } from "@/modules/yn/admin/banner-form"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Banner" }
export const instant = false

export default async function BannerAdminPage() {
  const [slides, media] = await Promise.all([readHeroSlides(), listMedia()])
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Banner"
        text="Hình, nhãn, tiêu đề, mô tả và hai nút trên banner trang chủ. Lưu xong khách thấy bản mới."
      />
      <BannerForm initial={slides} media={media} />
    </div>
  )
}
