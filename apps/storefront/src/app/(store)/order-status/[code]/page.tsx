import type { Metadata } from "next"

import { OrderDetail } from "@/modules/yn/order-lookup"

type Props = {
  params: Promise<{ code: string }>
  searchParams: Promise<{ phone?: string }>
}

export const instant = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  return { title: `Đơn ${code}` }
}

export default async function OrderStatusPage({ params, searchParams }: Props) {
  const { code } = await params
  const { phone } = await searchParams
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Trạng thái đơn</h1>
      <OrderDetail code={code} phone={phone} />
    </div>
  )
}
