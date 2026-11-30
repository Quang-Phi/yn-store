import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { sanitizeOrder, type OrderRecord } from "@/lib/order-model"

const filePath = path.join(process.cwd(), "src/data/orders.json")

export async function readOrders(): Promise<OrderRecord[]> {
  try {
    const parsed = JSON.parse(await readFile(filePath, "utf8"))
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const order = sanitizeOrder(item)
      return order ? [order] : []
    })
  } catch {
    return []
  }
}

export async function writeOrders(orders: OrderRecord[]) {
  await writeFile(filePath, `${JSON.stringify(orders.slice(0, 200), null, 2)}\n`)
}
