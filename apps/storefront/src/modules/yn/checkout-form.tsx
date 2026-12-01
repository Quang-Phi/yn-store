"use client"

import { useEffect, useState, type FormEvent, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { rememberAddress, readAddresses, type SavedAddress } from "@/lib/address-book"
import { findProduct } from "@/lib/catalog"
import {
  addressReady,
  applyPromo,
  cities,
  draftProblems,
  emptyDraft,
  phoneDigits,
  pickupPoint,
  shippingFee,
  type CheckoutDraft,
  type PromoRule,
} from "@/lib/checkout-policy"
import { draftCookie } from "@/lib/cart-cookie"
import { formatVnd } from "@/lib/money"
import { useCommerce, type CartLine } from "@/modules/yn/commerce-provider"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"

export const draftKey = "ynstore.checkout-draft"
const addressKey = "ynstore.last-address"

export function CheckoutForm({
  account,
  initialLines = [],
  promos,
}: {
  account: { name: string; email: string; phone: string } | null
  initialLines?: CartLine[]
  promos?: PromoRule[]
}) {
  const router = useRouter()
  const { ready, lines } = useCommerce()
  const source = ready ? lines : initialLines
  const [draft, setDraft] = useState<CheckoutDraft>(emptyDraft)
  const [productsOpen, setProductsOpen] = useState(true)
  const [error, setError] = useState("")
  const [savedHint, setSavedHint] = useState("")
  const [book, setBook] = useState<SavedAddress[]>([])
  const items = source.flatMap((line) => {
    if (!line.selected) return []
    const product = findProduct(line.handle)
    return product && product.price != null ? [{ ...line, name: product.name, price: product.price, image: product.image, stock: product.stock }] : []
  })
  const merchandise = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const readyAddress = addressReady(draft)
  const offer = applyPromo(draft.promo, merchandise, readyAddress ? shippingFee(draft) : 0, promos)
  const fee = readyAddress ? (offer ? offer.fee : shippingFee(draft)) : 0
  const discount = offer?.discount ?? 0

  useEffect(() => {
    let next = emptyDraft
    const raw = sessionStorage.getItem(draftKey)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as CheckoutDraft
        if (parsed && typeof parsed.name === "string" && (parsed.fulfillment === "delivery" || parsed.fulfillment === "pickup")) {
          next = { ...emptyDraft, ...parsed }
        }
      } catch {
        sessionStorage.removeItem(draftKey)
      }
    }
    const promo = sessionStorage.getItem("ynstore.promo") ?? ""
    if (!next.promo && promo) next = { ...next, promo }
    if (account && !next.name) {
      next = { ...next, name: account.name, phone: account.phone, email: account.email }
    }
    setDraft(next)
    setBook(readAddresses())
  }, [account])

  if (!ready && initialLines.length === 0) return null
  if (items.length === 0) {
    return (
      <>
        <CheckoutSteps current={1} />
        <div className="mt-6 rounded-3xl border bg-card p-6">
          <p className="font-medium">{source.length > 0 ? "Chưa chọn sản phẩm để thanh toán" : "Chưa có sản phẩm để thanh toán"}</p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/cart" />}>
            Về giỏ hàng
          </Button>
        </div>
      </>
    )
  }

  function patch(partial: Partial<CheckoutDraft>) {
    setDraft((current) => ({ ...current, ...partial }))
  }

  function useSavedAddress() {
    const raw = localStorage.getItem(addressKey)
    if (!raw) {
      setSavedHint("Máy này chưa lưu địa chỉ nào.")
      return
    }
    try {
      const saved = JSON.parse(raw) as Partial<CheckoutDraft>
      patch({
        fulfillment: "delivery",
        name: saved.name || draft.name,
        phone: saved.phone || draft.phone,
        email: saved.email || draft.email,
        city: saved.city || draft.city,
        district: saved.district || "",
        address: saved.address || "",
      })
      setSavedHint("Đã điền địa chỉ đã nhập trước đó.")
    } catch {
      setSavedHint("Địa chỉ đã lưu không đọc được.")
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = draftProblems(draft, promos)
    if (problem) return setError(problem)
    const over = items.find((item) => item.qty > item.stock)
    if (over) return setError(`${over.name} chỉ còn ${over.stock}. Giảm số lượng trong giỏ trước khi tiếp tục.`)
    sessionStorage.setItem(draftKey, JSON.stringify(draft))
    document.cookie = `${draftCookie}=${encodeURIComponent(JSON.stringify(draft))}; Path=/; Max-Age=86400; SameSite=Lax`
    if (draft.promo.trim()) sessionStorage.setItem("ynstore.promo", draft.promo.trim().toUpperCase())
    if (draft.fulfillment === "delivery") {
      localStorage.setItem(addressKey, JSON.stringify({
        name: draft.name,
        phone: draft.phone,
        email: draft.email,
        city: draft.city,
        district: draft.district,
        address: draft.address,
      }))
      setBook(rememberAddress({
        name: draft.name,
        phone: draft.phone,
        city: draft.city,
        district: draft.district,
        address: draft.address,
      }))
    }
    router.push("/checkout/xac-nhan")
  }

  return (
    <>
      <CheckoutSteps current={1} />
      <form onSubmit={submit} className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <details
            {...(productsOpen ? { open: true } : {})}
            onToggle={(event) => setProductsOpen(event.currentTarget.open)}
            className="rounded-2xl border bg-card shadow-sm"
          >
            <summary className="cursor-pointer px-4 py-4 font-semibold sm:px-5">Sản phẩm trong đơn ({items.length})</summary>
            <ul className="space-y-3 px-4 pb-4 sm:px-5">
              {items.map((item) => (
                <li key={item.handle} className="flex gap-3 text-sm">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                    <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-medium">{item.name}</span>
                    <span className="mt-1 block text-muted-foreground">Số lượng {item.qty}</span>
                  </span>
                  <span className="font-medium">{formatVnd(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
          </details>

          <Block title="Thông tin người đặt hàng">
            <Field label="Họ tên" required value={draft.name} autoComplete="name" onChange={(name) => patch({ name })} />
            <Field label="Số điện thoại" required value={draft.phone} inputMode="tel" autoComplete="tel" onChange={(phone) => patch({ phone: phoneDigits(phone) })} />
            <Field label="Email" required value={draft.email} type="email" autoComplete="email" onChange={(email) => patch({ email })} />
            <Field label="CCCD / CMND" value={draft.citizenId} inputMode="numeric" onChange={(citizenId) => patch({ citizenId })} />
            <p className="text-xs leading-5 text-muted-foreground">
              Thông tin chỉ dùng để giao hàng, xuất hóa đơn và đối soát đơn. Xem{" "}
              <Link href="/pages/chinh-sach-bao-mat" className="text-primary hover:underline">chính sách bảo mật</Link>.
            </p>
          </Block>

          <Block title="Hình thức nhận hàng">
            <div className="grid gap-2 sm:grid-cols-2">
              <Choice
                checked={draft.fulfillment === "delivery"}
                title="Giao hàng tận nơi"
                text="Phí tính sau khi có địa chỉ"
                onPick={() => patch({ fulfillment: "delivery" })}
              />
              <Choice
                checked={draft.fulfillment === "pickup"}
                title="Nhận tại cửa hàng"
                text="Không tính phí vận chuyển"
                onPick={() => patch({ fulfillment: "pickup" })}
              />
            </div>
          </Block>

          {draft.fulfillment === "pickup" ? (
            <Block title="Địa điểm nhận">
              <p className="text-sm font-medium">{pickupPoint.name}</p>
              <p className="text-sm leading-6 text-muted-foreground">{pickupPoint.address}</p>
              <p className="text-sm text-muted-foreground">{pickupPoint.hours} · {pickupPoint.phone}</p>
            </Block>
          ) : (
            <Block title="Địa chỉ nhận hàng">
              <label className="block text-sm">
                Tỉnh / thành phố <Required />
                <select
                  value={draft.city}
                  onChange={(event) => patch({ city: event.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border bg-card px-3"
                >
                  {cities.map((city) => (
                    <option key={city}>{city}</option>
                  ))}
                </select>
              </label>
              {book.length > 0 ? (
                <label className="block text-sm">
                  Địa chỉ đã lưu
                  <select
                    defaultValue=""
                    onChange={(event) => {
                      const picked = book.find((item) => item.id === event.target.value)
                      if (!picked) return
                      patch({ name: picked.name, phone: picked.phone, city: picked.city, district: picked.district, address: picked.address })
                    }}
                    className="mt-1 h-10 w-full rounded-lg border bg-card px-3"
                  >
                    <option value="">Chọn địa chỉ</option>
                    {book.map((item) => (
                      <option key={item.id} value={item.id}>{item.address}, {item.district}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <Field label="Phường / xã" required value={draft.district} onChange={(district) => patch({ district })} />
              <label className="block text-sm">
                Số nhà, đường <Required />
                <textarea
                  value={draft.address}
                  onChange={(event) => patch({ address: event.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                  placeholder="Số nhà, tên đường"
                />
              </label>
              <Button type="button" variant="outline" onClick={useSavedAddress}>
                Sử dụng địa chỉ đã nhập
              </Button>
              {savedHint ? <p className="text-sm text-muted-foreground">{savedHint}</p> : null}
            </Block>
          )}

          <Block title="Phương thức vận chuyển">
            {draft.fulfillment === "pickup" ? (
              <div className="rounded-2xl border border-primary p-3 ring-2 ring-primary">
                <p className="text-sm font-medium">Nhận tại cửa hàng</p>
                <p className="mt-1 text-sm text-muted-foreground">Phí {formatVnd(0)}</p>
              </div>
            ) : readyAddress ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <Choice
                  checked={draft.shipping !== "fast"}
                  title="Vận chuyển tiêu chuẩn"
                  text={`${formatVnd(shippingFee({ ...draft, shipping: "standard" }))} · 1–3 ngày`}
                  onPick={() => patch({ shipping: "standard" })}
                />
                <Choice
                  checked={draft.shipping === "fast"}
                  title="Giao nhanh"
                  text={`${formatVnd(shippingFee({ ...draft, shipping: "fast" }))} · ưu tiên trong ngày làm việc`}
                  onPick={() => patch({ shipping: "fast" })}
                />
              </div>
            ) : (
              <>
                <p className="text-sm leading-6 text-muted-foreground">Chọn địa chỉ nhận hàng để xem phương thức vận chuyển và phí.</p>
                <button type="button" disabled className="h-11 rounded-xl border px-3 text-sm text-muted-foreground">
                  Vận chuyển tiêu chuẩn
                </button>
              </>
            )}
          </Block>

          <Block title="Hóa đơn công ty">
            <label className="flex items-start gap-2 text-sm leading-5">
              <input type="checkbox" className="mt-1" checked={draft.invoice} onChange={(event) => patch({ invoice: event.target.checked })} />
              Xuất hóa đơn công ty
            </label>
            {draft.invoice ? (
              <>
                <Field label="Tên công ty" required value={draft.company} onChange={(company) => patch({ company })} />
                <Field label="Mã số thuế" required value={draft.taxCode} inputMode="numeric" onChange={(taxCode) => patch({ taxCode: taxCode.replace(/\D/g, "") })} />
                <Field label="Địa chỉ trên hóa đơn" required value={draft.invoiceAddress} onChange={(invoiceAddress) => patch({ invoiceAddress })} />
              </>
            ) : null}
          </Block>

          <Block title="Yêu cầu đặc biệt">
            <label className="flex items-start gap-2 text-sm leading-5">
              <input type="checkbox" className="mt-1" checked={draft.install} onChange={(event) => patch({ install: event.target.checked })} />
              Tôi cần hỗ trợ lắp đặt hoặc cài đặt
            </label>
            <label className="flex items-start gap-2 text-sm leading-5">
              <input
                type="checkbox"
                className="mt-1"
                checked={draft.otherReceiver}
                onChange={(event) => patch({ otherReceiver: event.target.checked })}
              />
              Nhờ người khác nhận hàng
            </label>
            {draft.otherReceiver ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Tên người nhận" required value={draft.receiverName} onChange={(receiverName) => patch({ receiverName })} />
                <Field label="Điện thoại người nhận" required value={draft.receiverPhone} inputMode="tel" onChange={(receiverPhone) => patch({ receiverPhone: phoneDigits(receiverPhone) })} />
              </div>
            ) : null}
            <label className="block text-sm">
              Ghi chú
              <textarea
                value={draft.note}
                onChange={(event) => patch({ note: event.target.value })}
                rows={2}
                className="mt-1 w-full rounded-lg border px-3 py-2"
                placeholder="Giờ nhận, hóa đơn, hướng dẫn giao"
              />
            </label>
          </Block>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit">Tiếp tục xác nhận đơn</Button>
        </div>
        <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-[var(--site-header)]">
          <h2 className="font-semibold">Tạm tính</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Tiền hàng</dt>
              <dd className="font-medium">{formatVnd(merchandise)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Phí vận chuyển</dt>
              <dd className="font-medium">{readyAddress || draft.fulfillment === "pickup" ? formatVnd(fee) : "Chưa có địa chỉ"}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Mã giảm</dt>
                <dd className="font-medium text-primary">-{formatVnd(discount)}</dd>
              </div>
            ) : null}
            <label className="block text-sm">
              Mã giảm
              <input
                value={draft.promo}
                onChange={(event) => patch({ promo: event.target.value.toUpperCase() })}
                className="mt-1 h-10 w-full rounded-lg border px-3 uppercase"
                placeholder="Mã giảm"
              />
            </label>
            <div className="flex justify-between gap-3 border-t pt-3">
              <dt>Dự kiến</dt>
              <dd className="text-lg font-semibold text-primary">{formatVnd(Math.max(0, merchandise - discount + (readyAddress || draft.fulfillment === "pickup" ? fee : 0)))}</dd>
            </div>
          </dl>
        </aside>
      </form>
    </>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  )
}

function Field({
  label,
  required,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
}: {
  label: string
  required?: boolean
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
  inputMode?: "tel" | "numeric" | "email" | "text"
}) {
  return (
    <label className="block text-sm">
      {label} {required ? <Required /> : <span className="text-muted-foreground">(không bắt buộc)</span>}
      <Input
        value={value}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10"
      />
    </label>
  )
}

function Required() {
  return <span className="text-primary">*</span>
}

function Choice({ checked, title, text, onPick }: { checked: boolean; title: string; text: string; onPick: () => void }) {
  return (
    <label className={`cursor-pointer rounded-2xl border p-3 ${checked ? "border-primary ring-2 ring-primary" : ""}`}>
      <input type="radio" className="sr-only" checked={checked} onChange={onPick} />
      <span className="block text-sm font-medium">{title}</span>
      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{text}</span>
    </label>
  )
}
