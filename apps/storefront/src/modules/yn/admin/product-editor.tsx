"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"

import { removeCreatedProduct, saveCatalogProduct, uploadProductImage } from "@/lib/catalog-actions"
import type { ProductDetails, StoryBlock } from "@/lib/catalog-ops"
import { formatVnd } from "@/lib/money"
import type { AdminProduct, EditorType } from "@/modules/yn/admin/model"
import { AdminHeader } from "@/modules/yn/admin-nav"
import { Button } from "@/components/ui/button"

const field = "h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function ProductEditor({
  title,
  text,
  product,
  categories,
  media,
  types,
  suggested,
  chipChoices,
}: {
  title: string
  text?: string
  product: AdminProduct | null
  categories: { slug: string; label: string }[]
  media: string[]
  types: EditorType[]
  suggested: ProductDetails
  chipChoices: { category: string; values: string[] }[]
}) {
  const router = useRouter()
  const initial = useRef(blankDraft(product, categories[0]?.slug ?? "ram", suggested))
  const [handle, setHandle] = useState(initial.current.handle)
  const [name, setName] = useState(initial.current.name)
  const [category, setCategory] = useState(initial.current.category)
  const [price, setPrice] = useState(initial.current.price ?? "")
  const [contact, setContact] = useState(product != null && product.price == null)
  const [compareAt, setCompareAt] = useState(initial.current.compareAt)
  const [stock, setStock] = useState(initial.current.stock)
  const [chips, setChips] = useState(initial.current.chips)
  const [details, setDetails] = useState<ProductDetails>(initial.current.details)
  const [hidden, setHidden] = useState(initial.current.hidden)
  const [images, setImages] = useState(initial.current.images)
  const [picked, setPicked] = useState(media[0] ?? "/media/ram.jpg")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const creating = product == null
  const dirty = useRef(false)
  const current = blankFromFields({ handle, name, category, price: contact || price === "" ? null : price, compareAt, stock, chips, hidden, images, details })
  dirty.current = JSON.stringify(current) !== JSON.stringify(initial.current)

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty.current) return
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [])

  function leave() {
    if (dirty.current && !window.confirm("Quay lại danh sách sẽ bỏ phần chưa lưu.")) return
    dirty.current = false
    router.push("/admin/hang-hoa")
  }

  function save(mode: "keep" | "draft") {
    const nextImages = images.length > 0 ? images : [picked]
    const nextHidden = mode === "draft" ? true : hidden
    startTransition(async () => {
      const result = await saveCatalogProduct({
        handle: handle.trim(),
        name: name.trim(),
        category,
        price: contact ? null : money(price),
        compareAt: compareAt.trim() ? money(compareAt) : null,
        chips,
        stock: Math.max(0, Math.round(Number(stock) || 0)),
        hidden: nextHidden,
        image: nextImages[0],
        images: nextImages,
        details,
      })
      setMessage(mode === "draft" && result.ok ? "Đã lưu nháp. Hàng chưa hiện trên cửa hàng." : result.message)
      if (!result.ok || !("handle" in result)) return
      setImages(nextImages)
      setHidden(nextHidden)
      initial.current = {
        ...current,
        handle: result.handle,
        hidden: nextHidden,
        images: nextImages,
        price: contact || price === "" ? null : price,
      }
      dirty.current = false
      router.push(`/admin/hang-hoa/${result.handle}`)
      router.refresh()
    })
  }

  return (
    <>
      <AdminHeader
        title={title}
        text={text}
        back={
          <button type="button" onClick={leave} className="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="size-4" />
            Quay lại
          </button>
        }
      />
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
        <ChipField category={category} choices={chipChoices} chips={chips} onChange={setChips} />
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
          Không hiện trên cửa hàng (nháp hoặc ngừng bán)
        </label>
        {price && !contact ? <p className="text-sm text-muted-foreground">Giá đang nhập: {formatVnd(money(price))}</p> : null}
        <ProductDetailsFields category={category} types={types} details={details} onChange={setDetails} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => save("draft")}>
            Lưu nháp
          </Button>
          <Button type="button" disabled={pending} onClick={() => save("keep")}>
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
    </>
  )
}

function ChipField({
  category,
  choices,
  chips,
  onChange,
}: {
  category: string
  choices: { category: string; values: string[] }[]
  chips: string[]
  onChange: (chips: string[]) => void
}) {
  const known = choices.find((item) => item.category === category)?.values ?? []
  const available = known.filter((value) => !chips.includes(value))
  return (
    <div className="text-sm">
      <p>Nhãn trên thẻ sản phẩm</p>
      <p className="mt-1 text-muted-foreground">Chọn nhãn đã có trong nhóm. Thẻ hiện 3 nhãn đầu.</p>
      {chips.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <li key={chip}>
              <button type="button" onClick={() => onChange(chips.filter((item) => item !== chip))} className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-background px-2.5">
                {chip}
                <span className="text-muted-foreground">Bỏ</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">Chưa gắn nhãn.</p>
      )}
      {available.length > 0 && chips.length < 8 ? (
        <select
          aria-label="Thêm nhãn"
          value=""
          onChange={(event) => {
            const value = event.target.value
            if (!value || chips.includes(value) || chips.length >= 8) return
            onChange([...chips, value])
          }}
          className={`${field} mt-2`}
        >
          <option value="">Thêm nhãn</option>
          {available.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      ) : known.length === 0 ? (
        <p className="mt-2 text-muted-foreground">Nhóm này chưa có nhãn để chọn.</p>
      ) : null}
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

  function valueOf(attr: EditorType["attributes"][number]) {
    return specs.find((row) => row.id === attr.id)?.value ?? specs.find((row) => row.label === attr.label)?.value ?? ""
  }

  function setAttr(attr: EditorType["attributes"][number], value: string) {
    const next = specs.filter((row) => row.id !== attr.id && row.label !== attr.label)
    onChange({ ...details, specs: value.trim() ? [...next, { id: attr.id, label: attr.label, value }] : next })
  }

  return (
    <div className="space-y-4 border-t pt-4">
      <div>
        <p className="font-semibold">Loại đang nhập: {type?.typeLabel ?? "Chưa khớp loại hàng"}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Thuộc tính đã có lựa chọn thì chọn trong danh sách. Chỉ chữ mô tả, cam kết và phần xem thêm là nhập tay.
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
          {attributes.map((attr) => {
            const value = valueOf(attr)
            const choices = attr.values.includes(value) || !value ? attr.values : [value, ...attr.values]
            return (
              <label key={attr.id} className="block text-sm">
                {attr.label}
                {attr.values.length > 0 ? (
                  <select value={value} onChange={(event) => setAttr(attr, event.target.value)} className={`${field} mt-1`}>
                    <option value="">Chưa chọn</option>
                    {choices.map((choice) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Chưa có lựa chọn. Thêm trong Loại hàng.</p>
                )}
              </label>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Loại này chưa có thuộc tính trong quản trị loại hàng.</p>
      )}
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

type Draft = {
  handle: string
  name: string
  category: string
  price: string | null
  compareAt: string
  stock: string
  chips: string[]
  hidden: boolean
  images: string[]
  details: ProductDetails
}

function blankDraft(product: AdminProduct | null, category: string, suggested: ProductDetails): Draft {
  return {
    handle: product?.handle ?? "",
    name: product?.name ?? "",
    category: product?.category ?? category,
    price: product?.price == null ? null : String(product.price),
    compareAt: product?.compareAt ? String(product.compareAt) : "",
    stock: String(product?.stock ?? 0),
    chips: product?.chips ?? [],
    hidden: product?.hidden ?? false,
    images: product?.images ?? [],
    details: suggested,
  }
}

function blankFromFields(fields: {
  handle: string
  name: string
  category: string
  price: string | null
  compareAt: string
  stock: string
  chips: string[]
  hidden: boolean
  images: string[]
  details: ProductDetails
}): Draft {
  return {
    handle: fields.handle,
    name: fields.name,
    category: fields.category,
    price: fields.price,
    compareAt: fields.compareAt,
    stock: fields.stock,
    chips: fields.chips,
    hidden: fields.hidden,
    images: fields.images,
    details: fields.details,
  }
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
