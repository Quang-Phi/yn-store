export type ProductOverride = {
  name?: string
  price?: number | null
  compareAt?: number | null
  category?: string
  chips?: string[]
  stock?: number
  hidden?: boolean
  image?: string
  images?: string[]
}

export type CreatedProduct = {
  handle: string
  name: string
  price: number | null
  compareAt?: number | null
  category: string
  chips: string[]
  image: string
  images?: string[]
  stock: number
  hidden?: boolean
}

export type CatalogOpsFile = {
  items: Record<string, ProductOverride>
  created: CreatedProduct[]
}

export function emptyOps(): CatalogOpsFile {
  return { items: {}, created: [] }
}

export function normalizeOps(value: unknown): CatalogOpsFile {
  if (!value || typeof value !== "object") return emptyOps()
  const raw = value as Partial<CatalogOpsFile>
  const items: Record<string, ProductOverride> = {}
  if (raw.items && typeof raw.items === "object") {
    for (const [handle, patch] of Object.entries(raw.items)) {
      const next = sanitizeOverride(patch)
      if (next) items[handle] = next
    }
  }
  const created = Array.isArray(raw.created)
    ? raw.created.flatMap((item) => {
        const product = sanitizeCreated(item)
        return product ? [product] : []
      })
    : []
  return { items, created }
}

export function sanitizeOverride(value: unknown): ProductOverride | null {
  if (!value || typeof value !== "object") return null
  const raw = value as ProductOverride
  const next: ProductOverride = {}
  if (typeof raw.name === "string" && raw.name.trim()) next.name = raw.name.trim().slice(0, 160)
  if (raw.price === null) next.price = null
  else if (typeof raw.price === "number" && raw.price >= 0) next.price = Math.round(raw.price)
  if (raw.compareAt === null) next.compareAt = null
  else if (typeof raw.compareAt === "number" && raw.compareAt >= 0) next.compareAt = Math.round(raw.compareAt)
  if (typeof raw.category === "string" && raw.category.trim()) next.category = raw.category.trim().slice(0, 80)
  if (Array.isArray(raw.chips)) next.chips = raw.chips.filter((chip) => typeof chip === "string" && chip.trim()).map((chip) => chip.trim().slice(0, 40)).slice(0, 8)
  if (typeof raw.stock === "number" && raw.stock >= 0) next.stock = Math.min(9999, Math.round(raw.stock))
  if (typeof raw.hidden === "boolean") next.hidden = raw.hidden
  if (typeof raw.image === "string" && safeImage(raw.image)) next.image = raw.image
  if (Array.isArray(raw.images)) {
    const images = raw.images.filter((image): image is string => typeof image === "string" && safeImage(image)).slice(0, 6)
    if (images.length > 0) next.images = images
  }
  return next
}

export function sanitizeCreated(value: unknown): CreatedProduct | null {
  if (!value || typeof value !== "object") return null
  const raw = value as CreatedProduct
  if (!/^[a-z0-9-]{3,60}$/.test(raw.handle ?? "")) return null
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 160) : ""
  if (!name) return null
  const override = sanitizeOverride(raw)
  return {
    handle: raw.handle,
    name,
    price: override?.price === undefined ? 0 : override.price,
    compareAt: override?.compareAt,
    category: override?.category || "ram",
    chips: override?.chips ?? [],
    image: override?.image || override?.images?.[0] || "/media/ram.jpg",
    images: override?.images,
    stock: override?.stock ?? 0,
    hidden: override?.hidden,
  }
}

export function safeImage(value: string) {
  if (value.startsWith("/media/") && !value.includes("..") && value.length < 180) return true
  return /^https:\/\/[^\s]{1,240}$/.test(value)
}
