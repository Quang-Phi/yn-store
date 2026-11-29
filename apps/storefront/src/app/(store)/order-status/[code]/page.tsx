import type { Metadata } from "next"

type Props = { params: Promise<{ code: string }> }

export const instant = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  return { title: `Đơn ${code}` }
}

export default async function OrderStatusPage({ params }: Props) {
  const { code } = await params

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Trạng thái đơn</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Mã <span className="font-medium text-foreground">{code}</span> chưa tra được vì chưa có
        đơn trên máy chủ. Khi có Medusa, trang này đối chiếu mã với số điện thoại.
      </p>
    </div>
  )
}
