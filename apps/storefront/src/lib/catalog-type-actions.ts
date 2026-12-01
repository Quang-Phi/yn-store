"use server"

import { writeFile } from "node:fs/promises"
import path from "node:path"
import { revalidatePath } from "next/cache"

import { readCatalogTypes, sanitizeCatalogTypes, type CatalogTypeFile } from "@/lib/catalog-types"
import { clearProductAttrs } from "@/lib/product-attrs"

export async function saveCatalogTypes(input: CatalogTypeFile) {
  const { file, dropped } = sanitizeCatalogTypes(input)
  if (dropped > 0 || file.types.length === 0) {
    return {
      ok: false as const,
      file: readCatalogTypes(),
      message: "Có loại hàng thiếu slug hợp lệ. Dùng chữ thường, số và dấu gạch, và ít nhất một slug danh mục.",
    }
  }
  if (process.env.NODE_ENV !== "development") {
    return {
      ok: false as const,
      file,
      message: "Bản đang chạy chỉ cho sửa loại hàng trên máy dev. Khách vẫn thấy bộ lọc đang lưu trong file.",
    }
  }

  const filePath = path.join(process.cwd(), "src/data/catalog-types.json")
  await writeFile(filePath, `${JSON.stringify(file, null, 2)}\n`)
  clearProductAttrs()
  revalidatePath("/", "layout")
  return { ok: true as const, file, message: "Đã lưu. Bộ lọc trên cửa hàng cập nhật theo từng loại hàng." }
}
