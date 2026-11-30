import { readFile } from "node:fs/promises"
import path from "node:path"

import { defaultTheme, parseTheme, type SiteTheme } from "@/lib/theme"

const filePath = path.join(process.cwd(), "src/data/theme.json")

export async function getTheme(): Promise<SiteTheme> {
  try {
    const raw = await readFile(filePath, "utf8")
    return parseTheme(JSON.parse(raw))
  } catch {
    return defaultTheme
  }
}

export function themeFilePath() {
  return filePath
}
