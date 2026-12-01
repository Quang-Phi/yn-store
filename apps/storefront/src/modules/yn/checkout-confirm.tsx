"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { findProduct } from "@/lib/catalog"
import { parseDraft, pickupPoint, type CheckoutDraft } from "@/lib/checkout-policy"
import { formatVnd } from "@/lib/money"
import { orderView } from "@/lib/order-model"
import { placeSale, quoteCheckout } from "@/lib/order-actions"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { draftKey } from "@/modules/yn/checkout-form"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"

type QuoteState = Awaited<ReturnType<typeof quoteCheckout>> | null

export function CheckoutConfirm() {
  const { ready, lines, rememberOrder, releaseSelected } = useCommerce()
  const [draft, setDraft] = useState<CheckoutDraft | null>(null)
  const [payment, setPayment] = useState<"cod" | "transfer">("cod")
  const [payKey, setPayKey] = useState("")
  const [quote, setQuote] = useState<QuoteState>(null)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [opened, setOpened] = useState(false)
  const items = lines.flatMap((line) => {
    if (!line.selected) return []
    const product = findProduct(line.handle)
    return product ? [{ handle: line.handle, qty: line.qty }] : []
  })
  const lineKey = items.map((item) => `${item.handle}:${item.qty}`).join("|")
  const signature = JSON.stringify({ payment, draft, lineKey })

  useEffect(() => {
    const raw = sessionStorage.getItem(draftKey)
    if (raw) {
      try {
        setDraft(parseDraft(JSON.parse(raw)))
      } catch {
        setDraft(null)
      }
    }
    setOpened(true)
  }, [])

  useEffect(() => {
    if (!draft) return
    const raw = sessionStorage.getItem("ynstore.pay-key")
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { key?: string; signature?: string }
        if (parsed.key && parsed.signature === signature) {
          setPayKey(parsed.key)
          return
        }
      } catch {
        sessionStorage.removeItem("ynstore.pay-key")
      }
    }
    const key = crypto.randomUUID()
    sessionStorage.setItem("ynstore.pay-key", JSON.stringify({ key, signature }))
    setPayKey(key)
  }, [draft, signature])

  useEffect(() => {
    if (!draft || !lineKey) return
    const lines = lineKey.split("|").map((row) => {
      const split = row.lastIndexOf(":")
      return { handle: row.slice(0, split), qty: Number(row.slice(split + 1)) }
    })
    let cancel = false
    quoteCheckout({ draft, payment, lines }).then((result) => {
      if (!cancel) setQuote(result)
    }).catch(() => {
      if (!cancel) setError("Chưa kiểm được tồn. Thử lại.")
    })
    return () => {
      cancel = true
    }
  }, [draft, lineKey, payment])

  if (!ready || !opened) return <p className="mt-6 text-sm text-muted-foreground">Đang mở đơn...</p>
  if (!draft || items.length === 0) {
    return (
      <>
        <CheckoutSteps current={2} />
        <div className="mt-6 rounded-3xl border bg-card p-6">
          <p className="font-medium">Chưa có thông tin để xác nhận.</p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/checkout" />}>
            Về bước thông tin
          </Button>
        </div>
      </>
    )
  }

  const short = quote && quote.ok ? quote.lines.filter((line) => line.available < line.qty) : []

  async function submit() {
    if (!draft || !payKey || pending) return
    setPending(true)
    setError("")
    let result: Awaited<ReturnType<typeof placeSale>>
    try {
      result = await placeSale({ idempotencyKey: payKey, draft, payment, lines: items })
    } catch {
      setPending(false)
      setError("Chưa đặt được. Kiểm tra lại đơn rồi bấm Đặt hàng lần nữa. Nếu đơn đã tạo, cùng nội dung sẽ mở lại đơn đó.")
      return
    }
    if (!result.ok) {
      setPending(false)
      setError(result.message)
      if (result.code === "conflict") {
        const key = crypto.randomUUID()
        sessionStorage.setItem("ynstore.pay-key", JSON.stringify({ key, signature }))
        setPayKey(key)
      }
      if (result.code === "stock") setQuote(await quoteCheckout({ draft, payment, lines: items }))
      return
    }
    rememberOrder(orderView(result.order))
    releaseSelected()
    window.location.assign(`/order-status/${result.order.code}?phone=${result.order.phone}`)
  }

  return (
    <>
      <CheckoutSteps current={2} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Review title="Sản phẩm" href="/cart" action="Sửa giỏ">
            {quote?.ok ? (
              <ul className="space-y-3">
                {quote.lines.map((line) => (
                  <li key={line.handle} className="flex gap-3 text-sm">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                      <Image src={line.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-medium">{line.name}</span>
                      <span className="mt-1 block text-muted-foreground">Số lượng {line.qty} · còn {line.available}</span>
                    </span>
                    <span className="font-medium">{formatVnd(line.price * line.qty)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{quote && !quote.ok ? quote.message : "Đang kiểm tra tồn và giá."}</p>
            )}
          </Review>
          <Review title="Người đặt" href="/checkout">
            <p className="text-sm">{draft.name}</p>
            <p className="text-sm text-muted-foreground">{draft.phone} · {draft.email}</p>
            {draft.citizenId ? <p className="text-sm text-muted-foreground">CCCD / CMND {draft.citizenId}</p> : null}
          </Review>
          <Review title="Giao nhận" href="/checkout">
            {draft.fulfillment === "pickup" ? (
              <p className="text-sm leading-6">Nhận tại {pickupPoint.name}, {pickupPoint.address}</p>
            ) : (
              <p className="text-sm leading-6">Giao tận nơi: {draft.address}, {draft.district}, {draft.city}</p>
            )}
            <p className="text-sm text-muted-foreground">
              {draft.fulfillment === "pickup" ? "Nhận tại cửa hàng" : "Vận chuyển tiêu chuẩn"}
              {quote?.ok ? ` · ${formatVnd(quote.shippingFee)}` : ""}
            </p>
            {draft.install ? <p className="text-sm">Cần hỗ trợ lắp đặt hoặc cài đặt.</p> : null}
            {draft.otherReceiver ? <p className="text-sm">Người nhận hộ: {draft.receiverName} · {draft.receiverPhone}</p> : null}
            {draft.note ? <p className="text-sm text-muted-foreground">Ghi chú: {draft.note}</p> : null}
          </Review>
        </div>
        <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-[var(--site-header)]">
          <h2 className="font-semibold">Thanh toán và xác nhận</h2>
          <div className="mt-3 grid gap-2">
            <Pay checked={payment === "cod"} title="Tiền mặt khi nhận" text="Thu lúc giao hoặc lúc nhận tại cửa hàng. Chưa ghi đã thu." onPick={() => setPayment("cod")} />
            <Pay checked={payment === "transfer"} title="Chuyển khoản" text="Giữ hàng 24 giờ. Hết hạn chưa ghi nhận tiền thì trả hàng về kho." onPick={() => setPayment("transfer")} />
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <Row label="Tiền hàng" value={quote?.ok ? formatVnd(quote.merchandise) : "..."} />
            <Row label="Phí vận chuyển" value={quote?.ok ? formatVnd(quote.shippingFee) : "..."} />
            <div className="flex justify-between gap-3 border-t pt-3">
              <dt>Tổng thanh toán</dt>
              <dd className="text-lg font-semibold text-primary">{quote?.ok ? formatVnd(quote.total) : "..."}</dd>
            </div>
          </dl>
          {short.length > 0 ? <p className="mt-3 text-sm text-destructive">{short[0].available <= 0 ? `${short[0].name} vừa hết hàng.` : `${short[0].name} chỉ còn ${short[0].available}.`}</p> : null}
          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
          <Button type="button" className="mt-4 w-full" disabled={pending || !payKey || !quote?.ok || short.length > 0} onClick={submit}>
            {pending ? "Đang giữ hàng..." : "Đặt hàng"}
          </Button>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Bấm Đặt hàng mới giữ tồn và tạo đơn. Bấm lại cùng nội dung không tạo thêm đơn. Nếu người khác vừa mua hết, đơn không được tạo và không ghi nhận tiền.
          </p>
        </aside>
      </div>
    </>
  )
}

function Review({ title, href, action = "Sửa", children }: { title: string; href: string; action?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <Link href={href} className="text-sm text-primary hover:underline">{action}</Link>
      </div>
      <div className="mt-3 space-y-1">{children}</div>
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

function Pay({ checked, title, text, onPick }: { checked: boolean; title: string; text: string; onPick: () => void }) {
  return (
    <label className={`cursor-pointer rounded-2xl border p-3 ${checked ? "border-primary ring-2 ring-primary" : ""}`}>
      <input type="radio" className="sr-only" checked={checked} onChange={onPick} />
      <span className="block text-sm font-medium">{title}</span>
      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{text}</span>
    </label>
  )
}
