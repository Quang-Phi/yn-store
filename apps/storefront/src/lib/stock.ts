export function defaultStock(handle: string) {
  let hash = 0
  for (let index = 0; index < handle.length; index += 1) {
    hash = (hash * 31 + handle.charCodeAt(index)) >>> 0
  }
  const roll = hash % 20
  if (roll === 0) return 0
  if (roll < 4) return roll
  return 4 + (hash % 18)
}

export function canPurchase(product: { price: number | null; stock: number; hidden?: boolean }) {
  return product.hidden !== true && product.price != null && product.stock > 0
}

export function stockLabel(product: { price: number | null; stock: number }) {
  if (product.price == null) return "Liên hệ"
  if (product.stock <= 0) return "Tạm hết hàng"
  return "Còn hàng"
}

export const lowStockAt = 3
