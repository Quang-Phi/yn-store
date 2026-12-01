"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ImagePlus } from "lucide-react"

import { removeCreatedProduct, saveCatalogProduct, uploadProductImage } from "@/lib/catalog-actions"
import { appendAttributeValue } from "@/lib/catalog-type-actions"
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
}: {
  title: string
  text?: string
  product: AdminProduct | null
  categories: { slug: string; label: string }[]
  media: string[]
  types: EditorType[]
  suggested: ProductDetails
}) {
  const router = useRouter()
  const initial = useRef(blankDraft(product, categories[0]?.slug ?? "ram", suggested, types))
  const [handle, setHandle] = useState(initial.current.handle)
  const [name, setName] = useState(initial.current.name)
  const [category, setCategory] = useState(initial.current.category)
  const [price, setPrice] = useState(initial.current.price ?? "")
  const [contact, setContact] = useState(product != null && product.price == null)
  const [compareAt, setCompareAt] = useState(initial.current.compareAt)
  const [stock, setStock] = useState(initial.current.stock)
  const [condition, setCondition] = useState(initial.current.condition)
  const [note, setNote] = useState(initial.current.note)
  const [cardSpecIds, setCardSpecIds] = useState(initial.current.cardSpecIds)
  const [details, setDetails] = useState<ProductDetails>(initial.current.details)
  const [hidden, setHidden] = useState(initial.current.hidden)
  const [images, setImages] = useState(initial.current.images)
  const [library, setLibrary] = useState(media)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const creating = product == null
  const dirty = useRef(false)
  const tags = cardTags(cardSpecIds, category, types, details)
  const current = blankFromFields({ handle, name, category, price: contact || price === "" ? null : price, compareAt, stock, condition, note, chips: tags, cardSpecIds, hidden, images, details })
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

  function addImage(url: string) {
    setImages((current) => (current.includes(url) || current.length >= 6 ? current : [...current, url]))
  }

  function uploadFile(file: File | undefined) {
    if (!file) return
    const body = new FormData()
    body.set("file", file)
    startTransition(async () => {
      const result = await uploadProductImage(body)
      if (result.ok && result.url) {
        setLibrary((current) => (current.includes(result.url) ? current : [result.url, ...current]))
        setImages((current) => {
          if (current.includes(result.url) || current.length >= 6) return current
          return [...current, result.url]
        })
        setMessage(images.length >= 6 ? "Đã tải vào thư viện. Mã này đã đủ 6 ảnh." : result.message)
        return
      }
      setMessage(result.message)
    })
  }

  function save(mode: "keep" | "draft") {
    const nextImages = images.length > 0 ? images : [library[0] ?? "/media/ram.jpg"]
    const nextHidden = mode === "draft" ? true : hidden
    startTransition(async () => {
      const result = await saveCatalogProduct({
        handle: handle.trim(),
        name: name.trim(),
        category,
        price: contact ? null : money(price),
        compareAt: compareAt.trim() ? money(compareAt) : null,
        chips: tags,
        stock: Math.max(0, Math.round(Number(stock) || 0)),
        condition: condition.trim(),
        note: note.trim(),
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
      >
        {product && !product.hidden ? (
          <Link href={`/products/${product.handle}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
            Xem trên cửa hàng
          </Link>
        ) : null}
      </AdminHeader>
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">Hình ảnh</h2>
            <p className="mt-1 text-sm text-muted-foreground">Ảnh đầu tiên hiện trên thẻ sản phẩm. Một mã gắn tối đa 6 ảnh.</p>
          </div>
          <p className="text-sm text-muted-foreground">{images.length}/6</p>
        </div>
        {images.length === 0 ? (
          <p className="mt-4 rounded-xl bg-muted px-3 py-6 text-center text-sm text-muted-foreground">Chưa gắn ảnh cho mã này.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {images.map((image, index) => (
              <li key={`${image}-${index}`} className="min-w-0">
                <span className="relative block aspect-square overflow-hidden rounded-xl border bg-[#efeae3]">
                  <Image src={image} alt="" fill sizes="160px" className="object-cover" />
                  {index === 0 ? (
                    <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">Ảnh chính</span>
                  ) : null}
                </span>
                <p className="mt-1.5 truncate text-xs text-muted-foreground" title={image.replace("/media/", "")}>
                  {image.replace("/media/", "")}
                </p>
                <div className="mt-1 flex gap-1">
                  {index > 0 ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => setImages([image, ...images.filter((item, itemIndex) => itemIndex !== index)])}>
                      Đặt chính
                    </Button>
                  ) : null}
                  <Button type="button" size="sm" variant="ghost" onClick={() => setImages(images.filter((_, itemIndex) => itemIndex !== index))}>
                    Gỡ
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 grid gap-3 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragOver(false)
              uploadFile(event.dataTransfer.files?.[0])
            }}
            className={`flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center ${dragOver ? "border-primary bg-primary/5" : "bg-muted/40"}`}
          >
            <span className="grid size-10 place-items-center rounded-full bg-background text-muted-foreground">
              <ImagePlus className="size-5" />
            </span>
            <p className="mt-3 text-sm font-medium">Tải ảnh lên</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Kéo thả vào đây. JPG, PNG hoặc WebP, dưới 2,5 MB.</p>
            <Button type="button" variant="outline" className="mt-3" disabled={pending} onClick={() => fileRef.current?.click()}>
              {pending ? "Đang tải" : "Chọn ảnh"}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                uploadFile(event.target.files?.[0])
                event.target.value = ""
              }}
            />
          </div>
          <div className="min-w-0 rounded-xl border p-3">
            <p className="text-sm font-medium">Thư viện</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Bấm một ảnh để gắn vào mã này.</p>
            <div className="mt-3 grid max-h-64 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6 xl:grid-cols-8">
              {library.map((image) => {
                const attached = images.includes(image)
                const name = image.replace("/media/", "")
                return (
                  <button
                    key={image}
                    type="button"
                    disabled={!attached && images.length >= 6}
                    onClick={() => addImage(image)}
                    title={attached ? `${name} đã gắn` : name}
                    aria-label={attached ? `${name} đã gắn` : `Gắn ${name}`}
                    className={`relative aspect-square overflow-hidden rounded-lg border bg-[#efeae3] ${attached ? "ring-2 ring-primary" : "hover:border-primary/50"} disabled:opacity-40`}
                  >
                    <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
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
          <label className="block text-sm">
            Tên hiển thị
            <input value={name} onChange={(event) => setName(event.target.value)} className={`${field} mt-1`} />
          </label>
          <label className="block text-sm">
            Ghi chú
            <input value={note} onChange={(event) => setNote(event.target.value)} className={`${field} mt-1`} />
          </label>
          <label className="block text-sm">
            Giá mới
            <input
              value={contact ? "" : price}
              disabled={contact}
              inputMode="numeric"
              onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ""))}
              className={`${field} mt-1`}
            />
          </label>
          <label className="block text-sm">
            Giá cũ
            <input value={compareAt} inputMode="numeric" onChange={(event) => setCompareAt(event.target.value.replace(/[^\d]/g, ""))} className={`${field} mt-1`} />
          </label>
          <label className="block text-sm">
            Giá vốn
            <input
              value={details.cost ?? ""}
              inputMode="numeric"
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d]/g, "")
                const next = { ...details }
                if (digits) next.cost = Number(digits)
                else delete next.cost
                setDetails(next)
              }}
              className={`${field} mt-1`}
            />
          </label>
          <label className="block text-sm">
            Tồn kho
            <input value={stock} inputMode="numeric" onChange={(event) => setStock(event.target.value.replace(/[^\d]/g, ""))} className={`${field} mt-1`} />
          </label>
          <label className="block text-sm">
            Nhà cung cấp
            <input
              value={details.supplier ?? ""}
              onChange={(event) => {
                const supplier = event.target.value
                const next = { ...details }
                if (supplier.trim()) next.supplier = supplier
                else delete next.supplier
                setDetails(next)
              }}
              className={`${field} mt-1`}
            />
          </label>
          <label className="block text-sm">
            Tình trạng
            <input value={condition} list="goi-y-tinh-trang" onChange={(event) => setCondition(event.target.value)} placeholder="Fullbox, Nobox, Like new…" className={`${field} mt-1`} />
            <datalist id="goi-y-tinh-trang">
              <option value="Fullbox" />
              <option value="Fullbox Like new" />
              <option value="Nobox" />
              <option value="Không box" />
              <option value="Hết bảo hành" />
            </datalist>
          </label>
        </div>
        {price && !contact && details.cost != null ? (
          <p className="text-sm text-muted-foreground">Lời trên một cái: {formatVnd(money(price) - details.cost)}</p>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={contact} onChange={(event) => setContact(event.target.checked)} />
          Giá liên hệ
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} />
          Không hiện trên cửa hàng (nháp hoặc ngừng bán)
        </label>
        {price && !contact ? <p className="text-sm text-muted-foreground">Giá mới: {formatVnd(money(price))}</p> : null}
        <ProductDetailsFields category={category} types={types} details={details} onChange={setDetails} cardSpecIds={cardSpecIds} onCardSpecIds={setCardSpecIds} images={images} />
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
    </div>
    </>
  )
}

function ProductDetailsFields({
  category,
  types,
  details,
  onChange,
  cardSpecIds,
  onCardSpecIds,
  images,
}: {
  category: string
  types: EditorType[]
  details: ProductDetails
  onChange: (details: ProductDetails) => void
  cardSpecIds: string[]
  onCardSpecIds: (ids: string[]) => void
  images: string[]
}) {
  const [typeList, setTypeList] = useState(types)
  const [added, setAdded] = useState<Record<string, string>>({})
  const [addNote, setAddNote] = useState("")
  const [adding, startAdd] = useTransition()
  const type = typeList.find((item) => item.slug === category)
  const attributes = type?.attributes ?? []
  const specs = details.specs ?? []
  const tags = cardTags(cardSpecIds, category, types, details)
  const full = tags.length >= 3

  function valueOf(attr: EditorType["attributes"][number]) {
    return attrValue(attr, specs)
  }

  function setAttr(attr: EditorType["attributes"][number], value: string) {
    const next = specs.filter((row) => row.id !== attr.id && row.label !== attr.label)
    onChange({ ...details, specs: value.trim() ? [...next, { id: attr.id, label: attr.label, value }] : next })
    if (!value.trim()) onCardSpecIds(cardSpecIds.filter((id) => id !== attr.id))
  }

  function toggleCard(id: string, on: boolean) {
    if (on) {
      if (cardSpecIds.includes(id) || full) return
      onCardSpecIds([...cardSpecIds, id])
      return
    }
    onCardSpecIds(cardSpecIds.filter((item) => item !== id))
  }

  return (
    <div className="space-y-4 border-t pt-4">
      <div>
        <p className="font-semibold">Loại đang nhập: {type?.typeLabel ?? "Chưa khớp loại hàng"}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Chọn thông số trong danh sách. Đánh dấu Hiện trên thẻ cho tối đa 3 thông số đã chọn. Chỉ chữ mô tả, cam kết và phần xem thêm là nhập tay.
        </p>
        <p className="mt-2 text-sm">Trên thẻ: {tags.length > 0 ? tags.join(" · ") : "chưa chọn thông số"}</p>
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
            const onCard = cardSpecIds.includes(attr.id) && value !== ""
            return (
              <div key={attr.id} className="text-sm">
                <label className="block">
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
                    <p className="mt-1 text-muted-foreground">Chưa có lựa chọn. Thêm trong Loại hàng.</p>
                  )}
                </label>
                {attr.values.length > 0 ? (
                  <label className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={onCard}
                      disabled={!value || (full && !onCard)}
                      onChange={(event) => toggleCard(attr.id, event.target.checked)}
                    />
                    Hiện trên thẻ
                  </label>
                ) : null}
                <form
                  className="mt-1 flex gap-1"
                  onSubmit={(event) => {
                    event.preventDefault()
                    const label = (added[attr.id] ?? "").trim()
                    if (!label) return
                    startAdd(async () => {
                      const result = await appendAttributeValue(attr.id, label)
                      setAddNote(result.message)
                      if (!result.ok || !result.label) return
                      setTypeList((current) => current.map((item) => ({
                        ...item,
                        attributes: item.attributes.map((row) => (
                          row.id === attr.id && !row.values.includes(result.label) ? { ...row, values: [...row.values, result.label] } : row
                        )),
                      })))
                      setAttr(attr, result.label)
                      setAdded((current) => ({ ...current, [attr.id]: "" }))
                    })
                  }}
                >
                  <input
                    value={added[attr.id] ?? ""}
                    onChange={(event) => setAdded((current) => ({ ...current, [attr.id]: event.target.value }))}
                    placeholder="Thêm lựa chọn"
                    aria-label={`Thêm lựa chọn ${attr.label}`}
                    className={field}
                  />
                  <Button type="submit" size="sm" variant="outline" disabled={adding}>Thêm</Button>
                </form>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Loại này chưa có thuộc tính trong quản trị loại hàng.</p>
      )}
      {addNote ? <p className="text-sm text-primary">{addNote}</p> : null}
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
        <label className="block text-sm">
          Ảnh trong phần thông tin sản phẩm
          <select
            value={details.storyImage && images.includes(details.storyImage) ? details.storyImage : ""}
            onChange={(event) => {
              const storyImage = event.target.value
              const next = { ...details }
              if (storyImage) next.storyImage = storyImage
              else delete next.storyImage
              onChange(next)
            }}
            className={`${field} mt-1`}
          >
            <option value="">Ảnh thứ 2 trong khối Hình ảnh</option>
            {images.map((image, index) => (
              <option key={`${image}-${index}`} value={image}>
                {index === 0 ? "Ảnh chính · " : ""}
                {image.replace("/media/", "")}
              </option>
            ))}
          </select>
        </label>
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
  condition: string
  note: string
  chips: string[]
  cardSpecIds: string[]
  hidden: boolean
  images: string[]
  details: ProductDetails
}

function blankDraft(product: AdminProduct | null, category: string, suggested: ProductDetails, types: EditorType[]): Draft {
  const nextCategory = product?.category ?? category
  const cardSpecIds = cardIdsFromChips(product?.chips ?? [], nextCategory, types, suggested.specs ?? [])
  const details = suggested
  return {
    handle: product?.handle ?? "",
    name: product?.name ?? "",
    category: nextCategory,
    price: product?.price == null ? null : String(product.price),
    compareAt: product?.compareAt ? String(product.compareAt) : "",
    stock: String(product?.stock ?? 0),
    condition: product?.condition ?? "",
    note: product?.note ?? "",
    chips: cardTags(cardSpecIds, nextCategory, types, details),
    cardSpecIds,
    hidden: product?.hidden ?? false,
    images: product?.images ?? [],
    details,
  }
}

function blankFromFields(fields: {
  handle: string
  name: string
  category: string
  price: string | null
  compareAt: string
  stock: string
  condition: string
  note: string
  chips: string[]
  cardSpecIds: string[]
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
    condition: fields.condition,
    note: fields.note,
    chips: fields.chips,
    cardSpecIds: fields.cardSpecIds,
    hidden: fields.hidden,
    images: fields.images,
    details: fields.details,
  }
}

function attrValue(attr: { id: string; label: string }, specs: { id: string; label: string; value: string }[]) {
  return specs.find((row) => row.id === attr.id)?.value ?? specs.find((row) => row.label === attr.label)?.value ?? ""
}

function cardIdsFromChips(chips: string[], category: string, types: EditorType[], specs: { id: string; label: string; value: string }[]) {
  const attributes = types.find((item) => item.slug === category)?.attributes ?? []
  const ids: string[] = []
  for (const chip of chips) {
    let best: { id: string; score: number } | null = null
    for (const attr of attributes) {
      if (ids.includes(attr.id) || attr.values.length === 0) continue
      const value = attrValue(attr, specs).trim()
      if (!value) continue
      const score = value === chip ? 2 : chip.length >= 2 && value.toLowerCase().includes(chip.toLowerCase()) ? 1 : 0
      if (score > 0 && (!best || score > best.score)) best = { id: attr.id, score }
    }
    if (best) ids.push(best.id)
    if (ids.length >= 3) break
  }
  return ids
}

function cardTags(ids: string[], category: string, types: EditorType[], details: ProductDetails) {
  const attributes = types.find((item) => item.slug === category)?.attributes ?? []
  const specs = details.specs ?? []
  return ids.flatMap((id) => {
    const attr = attributes.find((item) => item.id === id)
    if (!attr) return []
    const value = attrValue(attr, specs).trim()
    return value ? [value] : []
  }).slice(0, 3)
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
