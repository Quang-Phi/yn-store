import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const filePath = path.join(process.cwd(), "src/data/order-notes.json")

async function readMap(): Promise<Record<string, string>> {
  try {
    const raw = JSON.parse(await readFile(filePath, "utf8")) as unknown
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {}
    const next: Record<string, string> = {}
    for (const [code, note] of Object.entries(raw)) {
      if (!/^YN\d{8,12}$/.test(code) || typeof note !== "string") continue
      const text = note.trim().slice(0, 500)
      if (text) next[code] = text
    }
    return next
  } catch {
    return {}
  }
}

export async function readOrderNote(code: string) {
  const map = await readMap()
  return map[code] ?? ""
}

export async function writeOrderNote(code: string, note: string) {
  if (!/^YN\d{8,12}$/.test(code)) return { ok: false as const, message: "Không thấy đơn." }
  const map = await readMap()
  const text = note.trim().slice(0, 500)
  if (text) map[code] = text
  else delete map[code]
  await writeFile(filePath, `${JSON.stringify(map, null, 2)}\n`)
  return { ok: true as const, message: "Đã lưu ghi chú nội bộ." }
}
