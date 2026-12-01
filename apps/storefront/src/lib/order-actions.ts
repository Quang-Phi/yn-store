"use server"

import { revalidatePath } from "next/cache"

import { readOrderNote } from "@/lib/order-notes"
import { readBook } from "@/lib/sale-book"
import { staffSession } from "@/lib/staff-gate"
import { findOrderForCustomer, placeSaleInBook, quoteSale, recordPaymentInBook, sellableStock, transitionOrder } from "@/lib/sale-engine"
import type { OrderStatus } from "@/lib/order-model"

export async function stockSnapshot(handles: string[]) {
  return sellableStock(handles)
}

export async function quoteCheckout(input: unknown) {
  return quoteSale(input)
}

export async function placeSale(input: unknown) {
  const result = await placeSaleInBook(input)
  if (result.ok) {
    revalidatePath("/", "layout")
    revalidatePath("/admin/don-hang")
    revalidatePath("/admin/ton-kho")
  }
  return result
}

export async function setOrderStatus(code: string, status: OrderStatus) {
  if (!(await staffSession())) return { ok: false as const, message: "Đăng nhập quản trị trước khi lưu." }
  const result = await transitionOrder(code, status)
  if (result.ok) {
    revalidatePath("/admin/don-hang")
    revalidatePath("/", "layout")
    revalidatePath("/admin/ton-kho")
  }
  return result
}

export async function recordPayment(code: string) {
  if (!(await staffSession())) return { ok: false as const, message: "Đăng nhập quản trị trước khi lưu." }
  const result = await recordPaymentInBook(code)
  if (result.ok) {
    revalidatePath("/admin/don-hang")
    revalidatePath("/", "layout")
  }
  return result
}

export async function lookupOrder(code: string, phone: string) {
  return findOrderForCustomer(code, phone)
}

export async function adminOrder(code: string) {
  if (!(await staffSession())) return null
  const book = await readBook()
  const order = book.orders.find((item) => item.code === code) ?? null
  if (!order) return null
  return { order, note: await readOrderNote(code) }
}
