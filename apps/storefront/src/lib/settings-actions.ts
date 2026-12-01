"use server"

import { revalidatePath } from "next/cache"

import { devWriteBlocked } from "@/lib/catalog-store"
import { sanitizeEmail, sanitizeShop, writeEmailSettings, writeShopSettings, type EmailSettings, type ShopSettings } from "@/lib/settings"

export async function saveShopSettings(input: ShopSettings) {
  const blocked = await devWriteBlocked("Bản đang chạy không ghi được thông tin cửa hàng.")
  if (blocked) return blocked
  await writeShopSettings(sanitizeShop(input))
  revalidatePath("/", "layout")
  return { ok: true as const, message: "Đã lưu thông tin cửa hàng." }
}

export async function saveEmailSettings(input: EmailSettings) {
  const blocked = await devWriteBlocked("Bản đang chạy không ghi được cấu hình thư.")
  if (blocked) return blocked
  await writeEmailSettings(sanitizeEmail(input))
  revalidatePath("/admin/email")
  return { ok: true as const, message: "Đã lưu cấu hình thư. Thư gửi đi khi có máy chủ SMTP." }
}
