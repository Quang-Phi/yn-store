"use client"

import { useState, useTransition, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { saveCatalogTypes } from "@/lib/catalog-type-actions"
import { isSlug, type CatalogTypeFile, type FilterAttribute, type ProductType } from "@/lib/catalog-types"

export function TypeEditor({ initial }: { initial: CatalogTypeFile }) {
  const [file, setFile] = useState(initial)
  const [selected, setSelected] = useState(initial.types[0]?.id ?? "")
  const [matchText, setMatchText] = useState(initial.types[0]?.match.join(", ") ?? "")
  const [openAttr, setOpenAttr] = useState<string | null>(brandOf(initial, initial.types[0]))
  const [draftName, setDraftName] = useState("")
  const [draftAttr, setDraftAttr] = useState("")
  const [draftValue, setDraftValue] = useState("")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const current = file.types.find((type) => type.id === selected) ?? file.types[0]

  function choose(type: ProductType) {
    setSelected(type.id)
    setMatchText(type.match.join(", "))
    setOpenAttr(brandOf(file, type))
    setDraftValue("")
  }

  function patch(partial: Partial<ProductType>) {
    if (!current) return
    const id = current.id
    setFile((prev) => ({
      ...prev,
      types: prev.types.map((type) => (type.id === id ? { ...type, ...partial } : type)),
    }))
  }

  function patchAttribute(id: string, partial: Partial<FilterAttribute>) {
    setFile((prev) => ({
      ...prev,
      attributes: prev.attributes.map((attr) => (attr.id === id ? { ...attr, ...partial } : attr)),
    }))
  }

  function onMatch(text: string) {
    setMatchText(text)
    const match = [...new Set(text.split(/[\s,]+/).map((item) => item.trim().toLowerCase()).filter((item) => isSlug(item)))]
    patch({ match })
  }

  function addType(event: FormEvent) {
    event.preventDefault()
    const label = draftName.trim()
    const base = slugify(label)
    if (!base) {
      setMessage("Đặt tên loại hàng có chữ hoặc số.")
      return
    }
    let id = base
    let n = 2
    while (file.types.some((type) => type.id === id)) {
      id = `${base}-${n}`
      n += 1
    }
    const type: ProductType = { id, label: label.slice(0, 60), match: [id], filters: ["gia"] }
    setFile((prev) => ({ ...prev, types: [...prev.types, type] }))
    setSelected(id)
    setMatchText(id)
    setOpenAttr(null)
    setDraftName("")
    setMessage("Đã thêm loại. Bấm Lưu để cửa hàng dùng bản này.")
  }

  function removeType() {
    if (!current || file.types.length <= 1) return
    const types = file.types.filter((type) => type.id !== current.id)
    const next = types[0]
    setFile((prev) => ({ ...prev, types }))
    setSelected(next.id)
    setMatchText(next.match.join(", "))
    setOpenAttr(brandOf({ ...file, types }, next))
    setMessage("Đã xóa khỏi bản nháp. Bấm Lưu để cửa hàng cập nhật.")
  }

  function addAttribute(event: FormEvent) {
    event.preventDefault()
    if (!current) return
    const label = draftAttr.trim()
    const base = slugify(label)
    if (!base) {
      setMessage("Đặt tên thuộc tính có chữ hoặc số.")
      return
    }
    let id = `${current.id}-${base}`.slice(0, 60).replace(/-+$/g, "")
    let n = 2
    while (file.attributes.some((attr) => attr.id === id)) {
      const suffix = `-${n}`
      id = `${current.id}-${base}`.slice(0, 60 - suffix.length).replace(/-+$/g, "") + suffix
      n += 1
    }
    const attr: FilterAttribute = { id, label: label.slice(0, 80), field: "text", values: [] }
    setFile((prev) => ({
      ...prev,
      attributes: [...prev.attributes, attr],
      types: prev.types.map((type) => (type.id === current.id ? { ...type, filters: [...type.filters, id] } : type)),
    }))
    setOpenAttr(id)
    setDraftAttr("")
    setMessage("Đã thêm thuộc tính. Thêm giá trị bên trong, rồi bấm Lưu.")
  }

  function removeAttribute(id: string) {
    if (!current || id === "gia") return
    setFile((prev) => {
      const types = prev.types.map((type) => (type.id === current.id ? { ...type, filters: type.filters.filter((item) => item !== id) } : type))
      const used = types.some((type) => type.filters.includes(id))
      return {
        ...prev,
        types,
        attributes: used ? prev.attributes : prev.attributes.filter((attr) => attr.id !== id),
      }
    })
    if (openAttr === id) setOpenAttr(null)
  }

  function addValue(attr: FilterAttribute) {
    const label = draftValue.trim().replace(/\|/g, "/").slice(0, 120)
    if (!label) return
    if (attr.values.some((value) => value.label.toLowerCase() === label.toLowerCase())) {
      setMessage("Giá trị này đã có.")
      return
    }
    const ids = new Set(attr.values.map((value) => value.id))
    let id = slugify(label)
    let n = 2
    while (ids.has(id)) {
      const suffix = `-${n}`
      id = `${slugify(label).slice(0, 40 - suffix.length)}${suffix}`
      n += 1
    }
    patchAttribute(attr.id, { values: [...attr.values, { id, label }] })
    setDraftValue("")
  }

  function save() {
    setMessage("")
    startTransition(async () => {
      try {
        const result = await saveCatalogTypes(file)
        setMessage(result.message)
        if (!result.ok) return
        setFile(result.file)
        const type = result.file.types.find((item) => item.id === selected) ?? result.file.types[0]
        if (!type) return
        setSelected(type.id)
        setMatchText(type.match.join(", "))
      } catch {
        setMessage("Không lưu được. Thử lại.")
      }
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="h-fit rounded-3xl border bg-card p-3 lg:sticky lg:top-4">
        <div className="space-y-1">
          {file.types.map((type) => {
            const active = type.id === current?.id
            return (
              <button
                key={type.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => choose(type)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm ${active ? "bg-primary font-medium text-primary-foreground" : "hover:bg-muted"}`}
              >
                <span className="min-w-0 truncate">{type.label}</span>
                <span className={`text-xs ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{type.filters.length}</span>
              </button>
            )
          })}
        </div>
        <form onSubmit={addType} className="mt-3 space-y-2 border-t pt-3">
          <Input value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="Tên loại mới" aria-label="Tên loại mới" maxLength={60} />
          <Button type="submit" variant="outline" className="w-full">
            Thêm loại
          </Button>
        </form>
      </aside>

      <div className="min-w-0 space-y-6">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
          <p className="min-w-0 flex-1 text-sm leading-5 text-muted-foreground">{message || "Sửa giá trị xong thì lưu để trang danh mục dùng bộ lọc này."}</p>
          <Button type="button" onClick={save} disabled={pending || !current}>
            {pending ? "Đang lưu" : "Lưu loại hàng"}
          </Button>
        </div>

        {current ? (
          <section className="space-y-5 rounded-3xl border bg-card p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{current.label || current.id}</h2>
                <p className="text-sm text-muted-foreground">Mã {current.id}</p>
              </div>
              <Button type="button" variant="outline" onClick={removeType} disabled={file.types.length <= 1}>
                Xóa loại này
              </Button>
            </div>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Tên hiển thị</span>
              <Input value={current.label} maxLength={60} onChange={(event) => patch({ label: event.target.value.slice(0, 60) })} />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Khớp danh mục</span>
              <Input value={matchText} onChange={(event) => onMatch(event.target.value)} aria-label="Slug danh mục" />
              <span className="block text-xs leading-5 text-muted-foreground">
                Slug hoặc tiền tố, cách nhau bởi dấu phẩy. vga khớp vga-nvidia, vga-amd và trang Card/VGA.
              </span>
              {current.match.length === 0 ? <span className="block text-xs text-primary">Thêm ít nhất một slug trước khi lưu.</span> : null}
            </label>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold">Thuộc tính và giá trị</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  ASUS, MSI, dòng VGA, VRAM và mọi lựa chọn khác sửa tại đây. Thuộc tính chưa có sản phẩm vẫn hiện trên cửa hàng; khách chọn thì danh sách trống.
                </p>
              </div>
              {current.filters.map((id) => {
                const attr = file.attributes.find((item) => item.id === id)
                if (!attr) return null
                const opened = openAttr === attr.id
                return (
                  <div key={attr.id} className="rounded-2xl border">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm"
                      aria-expanded={opened}
                      onClick={() => {
                        setOpenAttr(opened ? null : attr.id)
                        setDraftValue("")
                      }}
                    >
                      <span className="min-w-0 font-medium">{attr.label || attr.id}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {attr.field === "price" ? "Theo giá đang bán" : attr.values.length > 0 ? `${attr.values.length} giá trị` : "Theo sản phẩm"}
                      </span>
                    </button>
                    {opened ? (
                      <div className="space-y-3 border-t px-3 py-3">
                        <label className="block space-y-1.5 text-sm">
                          <span className="font-medium">Tên trên bộ lọc</span>
                          <Input
                            value={attr.label}
                            maxLength={80}
                            aria-label={`Tên của ${attr.label}`}
                            onChange={(event) => patchAttribute(attr.id, { label: event.target.value.slice(0, 80) })}
                          />
                        </label>
                        {attr.field === "price" ? (
                          <p className="text-xs leading-5 text-muted-foreground">Khoảng giá tự chia theo sản phẩm đang bán. Khách vẫn nhập từ–đến.</p>
                        ) : (
                          <>
                            <form
                              className="flex gap-2"
                              onSubmit={(event) => {
                                event.preventDefault()
                                addValue(attr)
                              }}
                            >
                              <Input
                                value={draftValue}
                                maxLength={120}
                                placeholder="Thêm giá trị, ví dụ ASUS"
                                aria-label={`Giá trị mới cho ${attr.label}`}
                                onChange={(event) => setDraftValue(event.target.value)}
                              />
                              <Button type="submit" variant="outline">
                                Thêm
                              </Button>
                            </form>
                            {attr.values.length === 0 ? (
                              <p className="text-xs leading-5 text-muted-foreground">Chưa có danh sách riêng. Cửa hàng đang lấy giá trị từ thông số sản phẩm đang bán.</p>
                            ) : (
                              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                                {attr.values.map((value, index) => (
                                  <div key={value.id} className="flex items-center gap-2">
                                    <Input
                                      value={value.label}
                                      maxLength={120}
                                      aria-label={`Giá trị ${value.label}`}
                                      onChange={(event) =>
                                        patchAttribute(attr.id, {
                                          values: attr.values.map((item) =>
                                            item.id === value.id ? { ...item, label: event.target.value.replace(/\|/g, "/").slice(0, 120) } : item,
                                          ),
                                        })
                                      }
                                    />
                                    <Button
                                      type="button"
                                      variant="outline"
                                      disabled={index === 0}
                                      onClick={() => {
                                        const values = [...attr.values]
                                        const [item] = values.splice(index, 1)
                                        values.splice(index - 1, 0, item)
                                        patchAttribute(attr.id, { values })
                                      }}
                                    >
                                      Lên
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => patchAttribute(attr.id, { values: attr.values.filter((item) => item.id !== value.id) })}
                                    >
                                      Xóa
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        {attr.id !== "gia" ? (
                          <Button type="button" variant="outline" onClick={() => removeAttribute(attr.id)}>
                            Bỏ thuộc tính này
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
              <form onSubmit={addAttribute} className="flex gap-2">
                <Input value={draftAttr} maxLength={80} placeholder="Tên thuộc tính mới" aria-label="Tên thuộc tính mới" onChange={(event) => setDraftAttr(event.target.value)} />
                <Button type="submit" variant="outline">
                  Thêm thuộc tính
                </Button>
              </form>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}

function brandOf(file: CatalogTypeFile, type: ProductType | undefined) {
  if (!type) return null
  return (
    type.filters.find((id) => {
      const attr = file.attributes.find((item) => item.id === id)
      return attr?.field === "brand" || /hãng|thương hiệu/i.test(attr?.label ?? "")
    }) ?? null
  )
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
}
