import { readBook } from "@/lib/sale-book"

export async function readOrders() {
  try {
    const book = await readBook()
    return book.orders
  } catch {
    return []
  }
}
