"use server"

import { revalidatePath } from "next/cache"

import { devWriteBlocked } from "@/lib/catalog-store"
import { sanitizeHomeContent } from "@/lib/home-content"
import { storeHomeContent } from "@/lib/home-store"
import { usesDatabase } from "@/lib/sale-db"

export async function saveHomeContent(input: unknown) {
  const parsed = sanitizeHomeContent(input)
  if (!parsed.ok) return parsed
  if (!usesDatabase()) {
    const blocked = devWriteBlocked("Bản đang chạy không ghi được trang chủ. Khi có cơ sở dữ liệu, khách mới thấy bản vừa lưu.")
    if (blocked) return blocked
  }
  await storeHomeContent(parsed.content)
  revalidatePath("/")
  revalidatePath("/admin/trang-chu")
  return { ok: true as const, message: "Đã lưu. Trang chủ cập nhật theo bản này." }
}
