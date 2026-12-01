export type SpecRow = {
  id: string
  label: string
  value: string
}

export type StoryBlock = {
  title: string
  body: string
}

export type ProductDetails = {
  brand?: string
  warranty?: string
  sku?: string
  summary?: string
  storyImage?: string
  specs?: SpecRow[]
  story?: StoryBlock[]
  promises?: string[]
  cost?: number
  supplier?: string
}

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
  condition?: string
  note?: string
  details?: ProductDetails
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
  condition?: string
  note?: string
  details?: ProductDetails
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
  const condition = clip(raw.condition, 80)
  const note = clip(raw.note, 160)
  if (condition) next.condition = condition
  if (note) next.note = note
  if (typeof raw.image === "string" && safeImage(raw.image)) next.image = raw.image
  if (Array.isArray(raw.images)) {
    const images = raw.images.filter((image): image is string => typeof image === "string" && safeImage(image)).slice(0, 6)
    if (images.length > 0) next.images = images
  }
  const details = sanitizeDetails(raw.details)
  if (details) next.details = details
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
    condition: override?.condition,
    note: override?.note,
    details: override?.details,
  }
}

export function sanitizeDetails(value: unknown): ProductDetails | undefined {
  if (!value || typeof value !== "object") return undefined
  const raw = value as ProductDetails
  const details: ProductDetails = {}
  const brand = clip(raw.brand, 40)
  const warranty = clip(raw.warranty, 80)
  const sku = clip(raw.sku, 40)
  const summary = clip(raw.summary, 280)
  if (brand) details.brand = brand
  if (warranty) details.warranty = warranty
  if (sku) details.sku = sku
  if (summary) details.summary = summary
  if (typeof raw.cost === "number" && raw.cost >= 0) details.cost = Math.min(500_000_000, Math.round(raw.cost))
  const supplier = clip(raw.supplier, 80)
  if (supplier) details.supplier = supplier
  if (typeof raw.storyImage === "string" && safeImage(raw.storyImage)) details.storyImage = raw.storyImage
  if (Array.isArray(raw.specs)) {
    const specs = raw.specs.flatMap((item) => {
      if (!item || typeof item !== "object") return []
      const row = item as SpecRow
      const label = clip(row.label, 60)
      const text = clip(row.value, 120)
      if (!label || !text) return []
      const id = /^[a-z0-9-]{1,60}$/.test(row.id ?? "") ? row.id : slugId(label)
      return [{ id, label, value: text }]
    }).slice(0, 40)
    if (specs.length > 0) details.specs = specs
  }
  if (Array.isArray(raw.story)) {
    const story = raw.story.flatMap((item) => {
      if (!item || typeof item !== "object") return []
      const row = item as StoryBlock
      const title = clip(row.title, 80)
      const body = clip(row.body, 600)
      if (!title || !body) return []
      return [{ title, body }]
    }).slice(0, 6)
    if (story.length > 0) details.story = story
  }
  if (Array.isArray(raw.promises)) {
    const promises = raw.promises.flatMap((item) => {
      const text = clip(item, 140)
      return text ? [text] : []
    }).slice(0, 6)
    if (promises.length > 0) details.promises = promises
  }
  return Object.keys(details).length > 0 ? details : undefined
}

function clip(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max)
}

function slugId(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "thong-so"
}

export function safeImage(value: string) {
  if (value.startsWith("/media/") && !value.includes("..") && value.length < 180) return true
  return /^https:\/\/[^\s]{1,240}$/.test(value)
}
