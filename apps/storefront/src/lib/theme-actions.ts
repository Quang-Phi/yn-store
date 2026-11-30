"use server"

import { writeFile } from "node:fs/promises"
import { revalidatePath } from "next/cache"

import { parseTheme, type SiteTheme } from "@/lib/theme"
import { themeFilePath } from "@/lib/theme-store"

export async function saveTheme(input: SiteTheme) {
  const theme = parseTheme(input)
  if (process.env.NODE_ENV !== "development") {
    return {
      ok: false as const,
      theme,
      message: "Đã áp dụng trên trình duyệt này. Bản đang chạy không ghi file, khách khác vẫn thấy màu mặc định.",
    }
  }

  await writeFile(themeFilePath(), JSON.stringify(theme, null, 2))
  revalidatePath("/", "layout")
  return {
    ok: true as const,
    theme,
    message: "Đã lưu. Khách chưa tự chọn sáng hoặc tối sẽ thấy giao diện này.",
  }
}
