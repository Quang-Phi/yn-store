import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { seedHandles } from "@/data/catalog"
import { emptyOps, normalizeOps, type CatalogOpsFile } from "@/lib/catalog-ops"
import { defaultStock } from "@/lib/stock"

const filePath = path.join(process.cwd(), "src/data/catalog-ops.json")

export async function readCatalogOps(): Promise<CatalogOpsFile> {
  try {
    return normalizeOps(JSON.parse(await readFile(filePath, "utf8")))
  } catch {
    return emptyOps()
  }
}

export async function writeCatalogOps(ops: CatalogOpsFile) {
  await writeFile(filePath, `${JSON.stringify(normalizeOps(ops), null, 2)}\n`)
}

export function stockOf(ops: CatalogOpsFile, handle: string) {
  const created = ops.created.find((item) => item.handle === handle)
  if (created) return created.stock
  if (!seedHandles.includes(handle)) return null
  const override = ops.items[handle]?.stock
  return typeof override === "number" ? override : defaultStock(handle)
}

export function putStock(ops: CatalogOpsFile, handle: string, stock: number) {
  const next = Math.max(0, Math.min(9999, Math.round(stock)))
  const created = ops.created.find((item) => item.handle === handle)
  if (created) {
    created.stock = next
    return true
  }
  if (!seedHandles.includes(handle)) return false
  ops.items[handle] = { ...ops.items[handle], stock: next }
  return true
}

export async function listMedia() {
  const dir = path.join(process.cwd(), "public/media")
  const entries = await readdir(dir, { recursive: true })
  return entries
    .map(String)
    .filter((file) => /\.(jpe?g|png|webp|gif)$/i.test(file))
    .map((file) => `/media/${file.split(path.sep).join("/")}`)
    .sort((a, b) => a.localeCompare(b, "vi"))
}

export async function saveUpload(name: string, bytes: Buffer) {
  const dir = path.join(process.cwd(), "public/media/uploads")
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, name), bytes)
}

export function devWriteBlocked(message: string) {
  if (process.env.NODE_ENV === "development") return null
  return { ok: false as const, message }
}
