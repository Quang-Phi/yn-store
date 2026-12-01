"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { removeCreatedProduct, saveCatalogProduct, uploadProductImage } from "@/lib/catalog-actions"
import type { ProductDetails, SpecRow, StoryBlock } from "@/lib/catalog-ops"
import { formatVnd } from "@/lib/money"
import type { AdminProduct, EditorType } from "@/modules/yn/admin/model"
import { Button } from "@/components/ui/button"

const field = "h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function ProductEditor({
  product,
  categories,
  media,
  types,
  suggested,
}: {
  product: AdminProduct | null
  categories: { slug: string; label: string }[]
  media: string[]
  types: EditorType[]
  suggested: ProductDetails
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
  const [details, setDetails] = useState<ProductDetails>(suggested)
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
        details,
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
          Nhãn trên thẻ sản phẩm, cách nhau bởi dấu phẩy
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
        <ProductDetailsFields category={category} types={types} details={details} onChange={setDetails} />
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

function ProductDetailsFields({
  category,
  types,
  details,
  onChange,
}: {
  category: string
  types: EditorType[]
  details: ProductDetails
  onChange: (details: ProductDetails) => void
}) {
  const type = types.find((item) => item.slug === category)
  const attributes = type?.attributes ?? []
  const specs = details.specs ?? []
  const extras = specs.filter((row) => !attributes.some((attr) => attr.id === row.id || attr.label === row.label))

  function valueOf(attr: EditorType["attributes"][number]) {
    return specs.find((row) => row.id === attr.id)?.value ?? specs.find((row) => row.label === attr.label)?.value ?? ""
  }

  function setAttr(attr: EditorType["attributes"][number], value: string) {
    const next = specs.filter((row) => row.id !== attr.id && row.label !== attr.label)
    onChange({ ...details, specs: value.trim() ? [...next, { id: attr.id, label: attr.label, value }] : next })
  }

  function setExtra(index: number, patch: Partial<SpecRow>) {
    const next = extras.map((row, itemIndex) => (itemIndex === index ? { ...row, ...patch } : row))
    const kept = specs.filter((row) => attributes.some((attr) => attr.id === row.id || attr.label === row.label))
    onChange({ ...details, specs: [...kept, ...next] })
  }

  return (
    <div className="space-y-4 border-t pt-4">
      <div>
        <p className="font-semibold">Loại đang nhập: {type?.typeLabel ?? "Chưa khớp loại hàng"}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Các ô theo đúng thuộc tính của loại này. Dòng đã điền hiện trên trang sản phẩm và phần xem thêm.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Hãng
          <input value={details.brand ?? ""} onChange={(event) => onChange({ ...details, brand: event.target.value })} className={`${field} mt-1`} />
        </label>
        <label className="block text-sm">
          Mã hiển thị
          <input value={details.sku ?? ""} onChange={(event) => onChange({ ...details, sku: event.target.value })} className={`${field} mt-1`} />
        </label>
        <label className="block text-sm sm:col-span-2">
          Bảo hành
          <input value={details.warranty ?? ""} onChange={(event) => onChange({ ...details, warranty: event.target.value })} className={`${field} mt-1`} />
        </label>
      </div>
      {attributes.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {attributes.map((attr) => (
            <label key={attr.id} className="block text-sm">
              {attr.label}
              <input
                value={valueOf(attr)}
                list={attr.values.length > 0 ? `goi-y-${attr.id}` : undefined}
                onChange={(event) => setAttr(attr, event.target.value)}
                className={`${field} mt-1`}
              />
              {attr.values.length > 0 ? (
                <datalist id={`goi-y-${attr.id}`}>
                  {attr.values.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
              ) : null}
            </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Loại này chưa có thuộc tính trong quản trị loại hàng. Thêm dòng thông số bên dưới.</p>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium">Thông số khác đang hiện trên trang</p>
        {extras.map((row, index) => (
          <div key={`${row.id}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input value={row.label} onChange={(event) => setExtra(index, { label: event.target.value })} className={field} aria-label="Tên thông số" />
            <input value={row.value} onChange={(event) => setExtra(index, { value: event.target.value })} className={field} aria-label="Giá trị thông số" />
            <Button type="button" variant="outline" onClick={() => onChange({ ...details, specs: specs.filter((item) => item !== row) })}>
              Bỏ
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange({ ...details, specs: [...specs, { id: `them-${specs.length}`, label: "", value: "" }] })}
        >
          Thêm dòng thông số
        </Button>
      </div>
      <label className="block text-sm">
        Đoạn mở đầu bảng thông số
        <textarea value={details.summary ?? ""} rows={2} onChange={(event) => onChange({ ...details, summary: event.target.value })} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm" />
      </label>
      <div className="space-y-2">
        <p className="text-sm font-medium">Dòng cam kết cạnh nút mua</p>
        {(details.promises ?? []).map((line, index) => (
          <input
            key={index}
            value={line}
            aria-label={`Cam kết ${index + 1}`}
            onChange={(event) => {
              const promises = [...(details.promises ?? [])]
              promises[index] = event.target.value
              onChange({ ...details, promises })
            }}
            className={field}
          />
        ))}
      </div>
      <div className="space-y-3">
        <p className="text-sm font-medium">Phần xem thêm</p>
        {(details.story ?? []).map((block, index) => (
          <StoryEditor key={index} index={index} block={block} onChange={(next) => {
            const story = [...(details.story ?? [])]
            story[index] = next
            onChange({ ...details, story })
          }} />
        ))}
      </div>
    </div>
  )
}

function StoryEditor({
  index,
  block,
  onChange,
}: {
  index: number
  block: StoryBlock
  onChange: (block: StoryBlock) => void
}) {
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <label className="block text-sm">
        Tiêu đề mục {index + 1}
        <input value={block.title} onChange={(event) => onChange({ ...block, title: event.target.value })} className={`${field} mt-1`} />
      </label>
      <label className="block text-sm">
        Nội dung
        <textarea value={block.body} rows={3} onChange={(event) => onChange({ ...block, body: event.target.value })} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm" />
      </label>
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
