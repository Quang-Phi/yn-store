"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { removeCreatedProduct, saveCatalogProduct, uploadProductImage } from "@/lib/catalog-actions"
import { formatVnd } from "@/lib/money"
import type { AdminProduct } from "@/modules/yn/admin/model"
import { Button } from "@/components/ui/button"

const field = "h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function ProductEditor({
  product,
  categories,
  media,
}: {
  product: AdminProduct | null
  categories: { slug: string; label: string }[]
  media: string[]
}) {
  const router = useRouter()
  const [handle, setHandle] = useState(product?.handle ?? "")
  const [name, setName] = useState(product?.name ?? "")
  const [category, setCategory] = useState(product?.category ?? categories[0]?.slug ?? "ram")
  const [price, setPrice] = useState(product?.price == null ? "" : String(product.price))
  const [contact, setContact] = useState(product?.price == null && product != null)
  const [compareAt, setCompareAt] = useState(product?.compareAt ? String(product.compareAt) : "")
  const [stock, setStock] = useState(String(product?.stock ?? 0))
  const [chips, setChips] = useState(product?.chips.join(", ") ?? "")
  const [hidden, setHidden] = useState(product?.hidden ?? false)
  const [images, setImages] = useState(product?.images ?? [])
  const [picked, setPicked] = useState(media[0] ?? "/media/ram.jpg")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const creating = product == null

  function save() {
    const nextImages = images.length > 0 ? images : [picked]
    startTransition(async () => {
      const result = await saveCatalogProduct({
        handle: handle.trim(),
        name: name.trim(),
        category,
        price: contact ? null : money(price),
        compareAt: compareAt.trim() ? money(compareAt) : null,
        chips: chips.split(",").map((item) => item.trim()).filter(Boolean),
        stock: Math.max(0, Math.round(Number(stock) || 0)),
        hidden,
        image: nextImages[0],
        images: nextImages,
      })
      setMessage(result.message)
      if (result.ok && "handle" in result) {
        router.push(`/admin/hang-hoa/${result.handle}`)
        router.refresh()
      }
    })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4 rounded-2xl border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Mã hàng
            <input
              value={handle}
              disabled={!creating}
              onChange={(event) => setHandle(slugify(event.target.value))}
              className={`${field} mt-1 disabled:opacity-70`}
            />
          </label>
          <label className="block text-sm">
            Nhóm
            <select value={category} onChange={(event) => setCategory(event.target.value)} className={`${field} mt-1`}>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm">
          Tên hiển thị
          <input value={name} onChange={(event) => setName(event.target.value)} className={`${field} mt-1`} />
        </label>
        <label className="block text-sm">
          Thông số ngắn, cách nhau bởi dấu phẩy
          <input value={chips} onChange={(event) => setChips(event.target.value)} className={`${field} mt-1`} />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            Giá bán
            <input
              value={contact ? "" : price}
              disabled={contact}
              inputMode="numeric"
              onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ""))}
              className={`${field} mt-1`}
            />
          </label>
          <label className="block text-sm">
            Giá gạch
            <input value={compareAt} inputMode="numeric" onChange={(event) => setCompareAt(event.target.value.replace(/[^\d]/g, ""))} className={`${field} mt-1`} />
          </label>
          <label className="block text-sm">
            Tồn kho
            <input value={stock} inputMode="numeric" onChange={(event) => setStock(event.target.value.replace(/[^\d]/g, ""))} className={`${field} mt-1`} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={contact} onChange={(event) => setContact(event.target.checked)} />
          Giá liên hệ
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} />
          Ngừng bán, ẩn khỏi cửa hàng
        </label>
        {price && !contact ? <p className="text-sm text-muted-foreground">Giá đang nhập: {formatVnd(money(price))}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={pending} onClick={save}>
            {pending ? "Đang lưu" : "Lưu hàng"}
          </Button>
          {product?.custom ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!window.confirm("Xóa hàng này khỏi danh mục?")) return
                startTransition(async () => {
                  const result = await removeCreatedProduct(product.handle)
                  setMessage(result.message)
                  if (result.ok) router.push("/admin/hang-hoa")
                })
              }}
            >
              Xóa hàng tự thêm
            </Button>
          ) : null}
        </div>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
      <div className="space-y-3 rounded-2xl border bg-card p-4">
        <h2 className="font-semibold">Hình ảnh</h2>
        <ul className="space-y-2">
          {images.map((image, index) => (
            <li key={`${image}-${index}`} className="flex items-center gap-2">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-[#efeae3]">
                <Image src={image} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{index === 0 ? "Ảnh chính · " : ""}{image}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => setImages([image, ...images.filter((item, itemIndex) => itemIndex !== index)])}>
                Chính
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setImages(images.filter((_, itemIndex) => itemIndex !== index))}>
                Bỏ
              </Button>
            </li>
          ))}
          {images.length === 0 ? <li className="text-sm text-muted-foreground">Chưa chọn ảnh. Ảnh đầu tiên là ảnh trên thẻ sản phẩm.</li> : null}
        </ul>
        <label className="block text-sm">
          Chọn từ thư viện
          <select value={picked} onChange={(event) => setPicked(event.target.value)} className={`${field} mt-1`}>
            {media.map((image) => (
              <option key={image} value={image}>
                {image.replace("/media/", "")}
              </option>
            ))}
          </select>
        </label>
        <Button type="button" variant="outline" onClick={() => setImages([...images, picked].slice(0, 6))}>
          Thêm ảnh này
        </Button>
        <label className="block text-sm">
          Tải ảnh mới
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1 block w-full text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ""
              if (!file) return
              const body = new FormData()
              body.set("file", file)
              startTransition(async () => {
                const result = await uploadProductImage(body)
                setMessage(result.message)
                if (result.ok && result.url) setImages((current) => [...current, result.url].slice(0, 6))
              })
            }}
          />
        </label>
      </div>
    </div>
  )
}

function money(value: string) {
  return Math.max(0, Math.round(Number(value.replace(/\D/g, "")) || 0))
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
}
