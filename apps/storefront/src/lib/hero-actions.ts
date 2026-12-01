"use server"

import { revalidatePath } from "next/cache"

import { sanitizeHeroSlides } from "@/lib/hero"
import { storeHeroSlides } from "@/lib/hero-store"
import { devWriteBlocked } from "@/lib/catalog-store"
import { usesDatabase } from "@/lib/sale-db"

export async function saveHeroSlides(input: unknown) {
  const parsed = sanitizeHeroSlides(input)
  if (!parsed.ok) return parsed
  if (!usesDatabase()) {
    const blocked = devWriteBlocked("Bản đang chạy không ghi được banner. Khi có cơ sở dữ liệu, khách mới thấy bản vừa lưu.")
    if (blocked) return blocked
  }
  await storeHeroSlides(parsed.slides)
  revalidatePath("/")
  revalidatePath("/admin/banner")
  return { ok: true as const, message: "Đã lưu. Banner trên trang chủ cập nhật theo bản này." }
}
