import { readFileSync } from "node:fs"
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { builtinPromos, type PromoRule } from "@/lib/checkout-policy"

const filePath = path.join(process.cwd(), "src/data/promos.json")

export function readPromos(): PromoRule[] {
  try {
    return sanitizePromos(JSON.parse(readFileSync(filePath, "utf8")))
  } catch {
    return builtinPromos
  }
}

export async function writePromos(rules: PromoRule[]) {
  const next = sanitizePromos(rules)
  await writeFile(filePath, `${JSON.stringify(next, null, 2)}\n`)
  return next
}

export async function readPromosFile() {
  try {
    return sanitizePromos(JSON.parse(await readFile(filePath, "utf8")))
  } catch {
    return builtinPromos
  }
}

export function sanitizePromos(value: unknown): PromoRule[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return []
    const raw = item as Partial<PromoRule>
    const code = String(raw.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20)
    if (code.length < 3 || seen.has(code)) return []
    seen.add(code)
    const kind: PromoRule["kind"] = raw.kind === "ship" ? "ship" : "percent"
    const percent = Math.min(100, Math.max(0, Math.round(Number(raw.percent) || 0)))
    const cap = Math.min(50_000_000, Math.max(0, Math.round(Number(raw.cap) || 0)))
    const label = String(raw.label ?? "").trim().slice(0, 80) || (kind === "ship" ? "Miễn phí vận chuyển" : `Giảm ${percent}%`)
    return [{ code, kind, percent, cap, active: raw.active !== false, label }]
  }).slice(0, 20)
}
