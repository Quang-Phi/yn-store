"use client"

import { useState, useTransition, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { saveCatalogTypes } from "@/lib/catalog-type-actions"
import { filterFields, isSlug, type CatalogTypeFile, type ProductType } from "@/lib/catalog-types"

export function TypeEditor({ initial }: { initial: CatalogTypeFile }) {
  const [file, setFile] = useState(initial)
  const [selected, setSelected] = useState(initial.types[0]?.id ?? "")
  const [matchText, setMatchText] = useState(initial.types[0]?.match.join(", ") ?? "")
  const [draftName, setDraftName] = useState("")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const current = file.types.find((type) => type.id === selected) ?? file.types[0]

  function choose(type: ProductType) {
    setSelected(type.id)
    setMatchText(type.match.join(", "))
  }

  function patch(partial: Partial<ProductType>) {
    if (!current) return
    const id = current.id
    setFile((prev) => ({
      ...prev,
      types: prev.types.map((type) => (type.id === id ? { ...type, ...partial } : type)),
    }))
  }

  function toggleFilter(id: string) {
    if (!current) return
    const next = current.filters.includes(id) ? current.filters.filter((item) => item !== id) : [...current.filters, id]
    const order = file.attributes.map((attr) => attr.id)
    patch({ filters: order.filter((item) => next.includes(item)) })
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
    setMessage("Đã xóa khỏi bản nháp. Bấm Lưu để cửa hàng cập nhật.")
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
          <p className="min-w-0 flex-1 text-sm leading-5 text-muted-foreground">{message || "Sửa xong thì lưu để trang danh mục dùng bộ lọc này."}</p>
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
            <div>
              <h3 className="text-sm font-semibold">Thuộc tính lọc</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Tick mục khách được lọc. Mục hiện trên cửa hàng khi sản phẩm trong trang có thông số đó.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {file.attributes.map((attr) => (
                  <label key={attr.id} className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={current.filters.includes(attr.id)} onChange={() => toggleFilter(attr.id)} />
                    <span>{attr.label || filterFields.find((field) => field.id === attr.id)?.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="space-y-4 rounded-3xl border bg-card p-5">
          <div>
            <h2 className="text-lg font-semibold">Tên thuộc tính</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Tên này hiện trên bộ lọc của mọi loại hàng đang dùng thuộc tính đó.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {file.attributes.map((attr) => {
              const base = filterFields.find((field) => field.id === attr.id)?.label ?? attr.id
              return (
                <label key={attr.id} className="space-y-1.5 text-sm">
                  <span className="font-medium">{base}</span>
                  <Input
                    value={attr.label}
                    maxLength={40}
                    aria-label={`Tên hiển thị của ${base}`}
                    onChange={(event) =>
                      setFile((prev) => ({
                        ...prev,
                        attributes: prev.attributes.map((item) => (item.id === attr.id ? { ...item, label: event.target.value.slice(0, 40) } : item)),
                      }))
                    }
                  />
                </label>
              )
            })}
          </div>
        </section>
      </div>
    </div>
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
