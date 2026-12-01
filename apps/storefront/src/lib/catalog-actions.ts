"use server"

import { revalidatePath } from "next/cache"

import { seedHandles } from "@/data/catalog"
import { sanitizeCreated, sanitizeOverride, type CreatedProduct } from "@/lib/catalog-ops"
import { devWriteBlocked, putStock, readCatalogOps, saveUpload, writeCatalogOps } from "@/lib/catalog-store"
import { overlayInventory, persistInventoryDiff, upsertInventory, usesDatabase } from "@/lib/sale-db"
import { withSaleLock } from "@/lib/sale-lock"

export async function saveCatalogProduct(input: CreatedProduct) {
  const blocked = await devWriteBlocked("Bản đang chạy không ghi được hàng hóa. Sửa trên máy dev.")
  if (blocked) return blocked
  const product = sanitizeCreated(input)
  if (!product) return { ok: false as const, message: "Mã hàng chỉ gồm chữ thường, số và gạch ngang. Tên không được trống." }

  return withSaleLock(async () => {
    const ops = await readCatalogOps()
    if (seedHandles.includes(product.handle)) {
      ops.items[product.handle] = {
        ...ops.items[product.handle],
        name: product.name,
        price: product.price,
        compareAt: product.compareAt ?? null,
        category: product.category,
        chips: product.chips,
        stock: product.stock,
        hidden: product.hidden === true,
        image: product.image,
        images: product.images,
        condition: product.condition,
        note: product.note,
        details: product.details,
      }
    } else {
      const index = ops.created.findIndex((item) => item.handle === product.handle)
      if (index >= 0) ops.created[index] = product
      else ops.created.push(product)
    }
    await writeCatalogOps(ops)
    if (usesDatabase()) await upsertInventory(product.handle, product.stock)
    revalidatePath("/", "layout")
    return { ok: true as const, message: "Đã lưu hàng hóa.", handle: product.handle }
  })
}

export async function removeCreatedProduct(handle: string) {
  const blocked = await devWriteBlocked("Bản đang chạy không xóa được hàng.")
  if (blocked) return blocked
  return withSaleLock(async () => {
    const ops = await readCatalogOps()
    const next = ops.created.filter((item) => item.handle !== handle)
    if (next.length === ops.created.length) return { ok: false as const, message: "Hàng mẫu gốc thì ngừng bán, không xóa khỏi danh mục." }
    ops.created = next
    await writeCatalogOps(ops)
    revalidatePath("/", "layout")
    return { ok: true as const, message: "Đã xóa hàng tự thêm." }
  })
}

export async function saveStocks(rows: { handle: string; stock: number }[]) {
  const blocked = await devWriteBlocked("Bản đang chạy không ghi được tồn kho.")
  if (blocked) return blocked
  return withSaleLock(async () => {
    const ops = await readCatalogOps()
    await overlayInventory(ops)
    const before = structuredClone(ops)
    let changed = 0
    for (const row of rows) {
      if (putStock(ops, row.handle, row.stock)) changed += 1
    }
    if (changed === 0) return { ok: false as const, message: "Không có mã hàng nào để cập nhật." }
    if (usesDatabase()) await persistInventoryDiff(before, ops)
    else await writeCatalogOps(ops)
    revalidatePath("/", "layout")
    return { ok: true as const, message: `Đã cập nhật tồn của ${changed} mã.` }
  })
}

export async function uploadProductImage(formData: FormData) {
  const blocked = await devWriteBlocked("Bản đang chạy không lưu được ảnh mới.")
  if (blocked) return { ...blocked, url: "" }
  const file = formData.get("file")
  if (!(file instanceof File)) return { ok: false as const, url: "", message: "Chưa chọn ảnh." }
  const allowed = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp"
  if (!allowed) return { ok: false as const, url: "", message: "Chỉ nhận JPG, PNG hoặc WebP." }
  if (file.size > 2_500_000) return { ok: false as const, url: "", message: "Ảnh lớn hơn 2,5 MB." }
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  await saveUpload(name, Buffer.from(await file.arrayBuffer()))
  return { ok: true as const, url: `/media/uploads/${name}`, message: "Đã tải ảnh lên thư viện." }
}

export async function assignPrimaryImage(handle: string, image: string) {
  const override = sanitizeOverride({ image, images: [image] })
  const imageUrl = override?.image
  if (!imageUrl) return { ok: false as const, message: "Đường ảnh không dùng được." }
  const blocked = await devWriteBlocked("Bản đang chạy không gán được ảnh.")
  if (blocked) return blocked
  return withSaleLock(async () => {
    const ops = await readCatalogOps()
    const created = ops.created.find((item) => item.handle === handle)
    if (created) {
      created.image = imageUrl
      created.images = [imageUrl, ...(created.images ?? []).filter((item) => item !== imageUrl)].slice(0, 6)
    } else if (seedHandles.includes(handle)) {
      const current = ops.items[handle]?.images ?? []
      ops.items[handle] = {
        ...ops.items[handle],
        image: imageUrl,
        images: [imageUrl, ...current.filter((item) => item !== imageUrl)].slice(0, 6),
      }
    } else {
      return { ok: false as const, message: "Không thấy mã hàng." }
    }
    await writeCatalogOps(ops)
    revalidatePath("/", "layout")
    return { ok: true as const, message: "Đã đặt làm ảnh chính." }
  })
}
