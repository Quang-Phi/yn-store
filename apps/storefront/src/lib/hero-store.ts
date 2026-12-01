import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { sanitizeHeroSlides, seedHeroSlides, type HeroSlide } from "@/lib/hero"
import { readContent, usesDatabase, writeContent } from "@/lib/sale-db"

const filePath = path.join(process.cwd(), "src/data/hero.json")

export async function readHeroSlides(): Promise<HeroSlide[]> {
  if (usesDatabase()) {
    const stored = sanitizeHeroSlides(await readContent("hero"))
    if (stored.ok) return stored.slides
  }
  try {
    const stored = sanitizeHeroSlides(JSON.parse(await readFile(filePath, "utf8")))
    if (stored.ok) return stored.slides
  } catch {
    // Chưa có file thì dùng banner gốc.
  }
  return seedHeroSlides
}

export async function storeHeroSlides(slides: HeroSlide[]) {
  if (usesDatabase()) {
    await writeContent("hero", slides)
    return
  }
  await writeFile(filePath, `${JSON.stringify(slides, null, 2)}\n`)
}
