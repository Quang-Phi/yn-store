import { randomBytes } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const filePath = path.join(process.cwd(), "src/data/reviews.json")

export type ReviewStatus = "pending" | "shown" | "hidden"

export type StoreReview = {
  id: string
  handle: string
  name: string
  score: number
  body: string
  at: string
  status: ReviewStatus
}

async function readAll(): Promise<StoreReview[]> {
  try {
    const raw = JSON.parse(await readFile(filePath, "utf8")) as unknown
    return Array.isArray(raw) ? raw.flatMap(sanitize) : []
  } catch {
    return []
  }
}

async function writeAll(rows: StoreReview[]) {
  await writeFile(filePath, `${JSON.stringify(rows.slice(0, 400), null, 2)}\n`)
}

export async function reviewsForProduct(handle: string) {
  const rows = await readAll()
  return rows.filter((item) => item.handle === handle && item.status === "shown").slice(0, 20)
}

export async function allReviews() {
  return readAll()
}

export async function addReview(input: { handle: string; name: string; score: number; body: string }) {
  const handle = input.handle.trim().slice(0, 60)
  const name = input.name.trim().slice(0, 40)
  const body = input.body.trim().slice(0, 400)
  const score = Math.min(5, Math.max(1, Math.round(input.score)))
  if (!/^[a-z0-9-]{3,60}$/.test(handle)) return { ok: false as const, message: "Không thấy sản phẩm." }
  if (name.length < 2 || body.length < 8) return { ok: false as const, message: "Nhập tên và nội dung từ 8 ký tự." }
  const rows = await readAll()
  rows.unshift({
    id: randomBytes(8).toString("hex"),
    handle,
    name,
    score,
    body,
    at: new Date().toISOString(),
    status: "pending",
  })
  await writeAll(rows)
  return { ok: true as const, message: "Đã gửi. Đánh giá hiện sau khi cửa hàng xem." }
}

export async function setReviewStatus(id: string, status: ReviewStatus) {
  const rows = await readAll()
  const row = rows.find((item) => item.id === id)
  if (!row) return { ok: false as const, message: "Không thấy đánh giá." }
  row.status = status
  await writeAll(rows)
  return { ok: true as const, message: status === "shown" ? "Đã hiện đánh giá." : status === "hidden" ? "Đã ẩn đánh giá." : "Đã chuyển về chờ xem." }
}

export async function removeReview(id: string) {
  const rows = await readAll()
  const next = rows.filter((item) => item.id !== id)
  if (next.length === rows.length) return { ok: false as const, message: "Không thấy đánh giá." }
  await writeAll(next)
  return { ok: true as const, message: "Đã xóa đánh giá." }
}

function sanitize(value: unknown): StoreReview[] {
  if (!value || typeof value !== "object") return []
  const raw = value as Partial<StoreReview>
  const handle = String(raw.handle ?? "")
  const name = String(raw.name ?? "").trim().slice(0, 40)
  const body = String(raw.body ?? "").trim().slice(0, 400)
  if (!/^[a-z0-9-]{3,60}$/.test(handle) || name.length < 2 || body.length < 8) return []
  const status = raw.status === "shown" || raw.status === "hidden" ? raw.status : "pending"
  return [{
    id: /^[a-f0-9]{8,32}$/.test(String(raw.id ?? "")) ? String(raw.id) : randomBytes(8).toString("hex"),
    handle,
    name,
    score: Math.min(5, Math.max(1, Math.round(Number(raw.score) || 5))),
    body,
    at: typeof raw.at === "string" ? raw.at : new Date().toISOString(),
    status,
  }]
}
