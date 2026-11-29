import { readFile } from "node:fs/promises"
import path from "node:path"

import { mainMenu, type MenuNode } from "@/data/menu"
import { ensureMenuIds, sanitizeMenu } from "@/lib/menu-tree"

const filePath = path.join(process.cwd(), "src/data/navigation.json")

export async function getNavigation(): Promise<MenuNode[]> {
  try {
    const raw = await readFile(filePath, "utf8")
    const menu = ensureMenuIds(sanitizeMenu(JSON.parse(raw)))
    if (menu.length > 0) return menu
  } catch {
    // Chưa lưu bản riêng thì dùng menu gốc.
  }
  return ensureMenuIds(mainMenu)
}
