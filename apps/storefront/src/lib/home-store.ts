import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { sanitizeHomeContent, seedHomeContent, type HomeContent } from "@/lib/home-content"
import { readContent, usesDatabase, writeContent } from "@/lib/sale-db"

const filePath = path.join(process.cwd(), "src/data/home.json")

export async function readHomeContent(): Promise<HomeContent> {
  if (usesDatabase()) {
    const stored = sanitizeHomeContent(await readContent("home"))
    if (stored.ok) return stored.content
  }
  try {
    const stored = sanitizeHomeContent(JSON.parse(await readFile(filePath, "utf8")))
    if (stored.ok) return stored.content
  } catch {
    // Chưa có file thì dùng nội dung gốc.
  }
  return seedHomeContent
}

export async function storeHomeContent(content: HomeContent) {
  if (usesDatabase()) {
    await writeContent("home", content)
    return
  }
  await writeFile(filePath, `${JSON.stringify(content, null, 2)}\n`)
}
