"use server"

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { revalidatePath } from "next/cache"

import { devWriteBlocked } from "@/lib/catalog-store"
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
  const blocked = await devWriteBlocked("Bản đang chạy chỉ cho sửa loại hàng trên máy dev. Khách vẫn thấy bộ lọc đang lưu trong file.")
  if (blocked) return { ...blocked, file }

  const filePath = path.join(process.cwd(), "src/data/catalog-types.json")
  await writeFile(filePath, `${JSON.stringify(file, null, 2)}\n`)
  clearProductAttrs()
  revalidatePath("/", "layout")
  return { ok: true as const, file, message: "Đã lưu. Bộ lọc trên cửa hàng cập nhật theo từng loại hàng." }
}

export async function appendAttributeValue(attributeId: string, label: string) {
  const blocked = await devWriteBlocked("Chưa thêm được lựa chọn.")
  if (blocked) return { ...blocked, label: "" }
  const text = label.trim().slice(0, 40)
  if (text.length < 1) return { ok: false as const, label: "", message: "Nhập lựa chọn cần thêm." }
  const filePath = path.join(process.cwd(), "src/data/catalog-types.json")
  const current = sanitizeCatalogTypes(JSON.parse(await readFile(filePath, "utf8"))).file
  const attribute = current.attributes.find((item) => item.id === attributeId)
  if (!attribute) return { ok: false as const, label: "", message: "Không thấy thuộc tính này." }
  const id = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "gia-tri"
  const existing = attribute.values.find((item) => item.label.toLowerCase() === text.toLowerCase() || item.id === id)
  if (!existing) attribute.values.push({ id, label: text })
  await writeFile(filePath, `${JSON.stringify(current, null, 2)}\n`)
  clearProductAttrs()
  revalidatePath("/", "layout")
  return { ok: true as const, label: existing?.label ?? text, message: existing ? "Lựa chọn này đã có." : "Đã thêm lựa chọn vào loại hàng." }
}
