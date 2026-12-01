export type SavedAddress = {
  id: string
  name: string
  phone: string
  city: string
  district: string
  address: string
}

const key = "ynstore.addresses"

export function readAddresses(): SavedAddress[] {
  if (typeof window === "undefined") return []
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const row = sanitize(item)
      return row ? [row] : []
    }).slice(0, 8)
  } catch {
    return []
  }
}

export function writeAddresses(rows: SavedAddress[]) {
  localStorage.setItem(key, JSON.stringify(rows.slice(0, 8)))
}

export function rememberAddress(row: Omit<SavedAddress, "id">) {
  const clean = sanitize({ ...row, id: "new" })
  if (!clean) return readAddresses()
  const rows = readAddresses()
  const same = rows.find((item) => item.city === clean.city && item.district === clean.district && item.address === clean.address)
  const next = same
    ? rows.map((item) => (item.id === same.id ? { ...clean, id: item.id } : item))
    : [{ ...clean, id: crypto.randomUUID() }, ...rows]
  writeAddresses(next)
  return next.slice(0, 8)
}

function sanitize(value: unknown): SavedAddress | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<SavedAddress>
  const name = String(raw.name ?? "").trim().slice(0, 80)
  const phone = String(raw.phone ?? "").replace(/\D/g, "").slice(0, 10)
  const city = String(raw.city ?? "").trim().slice(0, 80)
  const district = String(raw.district ?? "").trim().slice(0, 80)
  const address = String(raw.address ?? "").trim().slice(0, 180)
  if (name.length < 2 || district.length < 2 || address.length < 8) return null
  return { id: String(raw.id ?? "").slice(0, 64) || "saved", name, phone, city, district, address }
}
