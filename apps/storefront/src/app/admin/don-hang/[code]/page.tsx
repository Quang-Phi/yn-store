import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { adminOrder } from "@/lib/order-actions"
import { readShopSettings } from "@/lib/settings"
import { OrderDesk } from "@/modules/yn/admin/order-desk"

type Props = { params: Promise<{ code: string }> }

export const metadata: Metadata = { title: "Chi tiết đơn" }
export const instant = false

export default async function OrderDeskPage({ params }: Props) {
  const { code } = await params
  const [found, shop] = await Promise.all([adminOrder(code), readShopSettings()])
  if (!found) notFound()
  return (
    <div className="px-4 py-6 lg:px-8">
      <OrderDesk
        order={found.order}
        note={found.note}
        shopName={shop.name}
        address={shop.address}
        phone={shop.phoneDisplay}
      />
    </div>
  )
}
