"use server"

import { writeFile } from "node:fs/promises"
import path from "node:path"
import { revalidatePath } from "next/cache"

import type { MenuNode } from "@/data/menu"
import { ensureMenuIds, sanitizeMenu } from "@/lib/menu-tree"

export async function saveNavigation(input: MenuNode[]) {
  const menu = ensureMenuIds(sanitizeMenu(input))
  if (menu.length === 0) {
    return { ok: false as const, message: "Menu trống hoặc có đường dẫn không hợp lệ." }
  }
  if (process.env.NODE_ENV !== "development") {
    return {
      ok: false as const,
      message: "Bản đang chạy chỉ cho sửa menu trên máy dev. Khi có Medusa, màn này ghi vào cơ sở dữ liệu.",
    }
  }

  const filePath = path.join(process.cwd(), "src/data/navigation.json")
  await writeFile(filePath, JSON.stringify(menu, null, 2))
  revalidatePath("/", "layout")
  return { ok: true as const, message: "Đã lưu. Menu trên cửa hàng cập nhật theo bản này." }
}
