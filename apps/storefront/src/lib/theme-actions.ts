"use server"

import { writeFile } from "node:fs/promises"
import { revalidatePath } from "next/cache"

import { devWriteBlocked } from "@/lib/catalog-store"
import { parseTheme, type SiteTheme } from "@/lib/theme"
import { themeFilePath } from "@/lib/theme-store"

export async function saveTheme(input: SiteTheme) {
  const theme = parseTheme(input)
  const blocked = await devWriteBlocked("Đã áp dụng trên trình duyệt này. Bản đang chạy không ghi file, khách khác vẫn thấy màu mặc định.")
  if (blocked) return { ...blocked, theme }

  await writeFile(themeFilePath(), JSON.stringify(theme, null, 2))
  revalidatePath("/", "layout")
  return {
    ok: true as const,
    theme,
    message: "Đã lưu. Khách chưa tự chọn sáng hoặc tối sẽ thấy giao diện này.",
  }
}
