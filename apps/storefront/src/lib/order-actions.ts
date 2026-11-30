"use server"

import { revalidatePath } from "next/cache"

import { takeStock } from "@/lib/catalog-actions"
import { sanitizeOrder, type OrderStatus } from "@/lib/order-model"
import { readOrders, writeOrders } from "@/lib/orders"

export async function recordOrder(input: unknown) {
  if (process.env.NODE_ENV !== "development") {
    return { ok: false as const, message: "Đơn được giữ trên trình duyệt khách. Máy chủ công khai chưa có sổ đơn." }
  }
  const order = sanitizeOrder(input)
  if (!order) return { ok: false as const, message: "Đơn không hợp lệ." }
  const orders = await readOrders()
  if (orders.some((item) => item.code === order.code)) return { ok: true as const, message: "Đơn đã có trong sổ." }
  await writeOrders([order, ...orders])
  await takeStock(order.lines.map((line) => ({ handle: line.handle, qty: line.qty })))
  revalidatePath("/admin/don-hang")
  return { ok: true as const, message: "Đã ghi đơn và trừ tồn." }
}

export async function lookupOrder(code: string, phone: string) {
  const digits = phone.replace(/\D/g, "")
  const orders = await readOrders()
  return orders.find((order) => order.code.toLowerCase() === code.trim().toLowerCase() && order.phone === digits) ?? null
}

export async function setOrderStatus(code: string, status: OrderStatus) {
  if (process.env.NODE_ENV !== "development") {
    return { ok: false as const, message: "Bản đang chạy không đổi được trạng thái đơn." }
  }
  const orders = await readOrders()
  const index = orders.findIndex((order) => order.code === code)
  if (index < 0) return { ok: false as const, message: "Không thấy đơn." }
  orders[index] = { ...orders[index], status }
  await writeOrders(orders)
  revalidatePath("/admin/don-hang")
  return { ok: true as const, message: "Đã cập nhật đơn." }
}
