"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { assignPrimaryImage, uploadProductImage } from "@/lib/catalog-actions"
import type { AdminProduct } from "@/modules/yn/admin/model"
import { Button } from "@/components/ui/button"

export function MediaBoard({ media, products }: { media: string[]; products: AdminProduct[] }) {
  const router = useRouter()
  const [handle, setHandle] = useState(products[0]?.handle ?? "")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const users = new Map<string, AdminProduct[]>()
  for (const product of products) {
    const list = users.get(product.image) ?? []
    list.push(product)
    users.set(product.image, list)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2 rounded-2xl border bg-card p-4">
        <label className="text-sm">
          Tải ảnh vào thư viện
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1 block text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ""
              if (!file) return
              const body = new FormData()
              body.set("file", file)
              startTransition(async () => {
                const result = await uploadProductImage(body)
                setMessage(result.message)
                if (result.ok) router.refresh()
              })
            }}
          />
        </label>
        <label className="min-w-56 flex-1 text-sm">
          Gán ảnh đang bấm làm ảnh chính cho
          <select value={handle} onChange={(event) => setHandle(event.target.value)} className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm">
            {products.map((product) => (
              <option key={product.handle} value={product.handle}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {media.map((image) => {
          const used = users.get(image) ?? []
          return (
            <article key={image} className="overflow-hidden rounded-2xl border bg-card">
              <div className="relative aspect-square bg-[#efeae3]">
                <Image src={image} alt="" fill sizes="240px" className="object-cover" />
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs text-muted-foreground">{image.replace("/media/", "")}</p>
                <p className="text-sm">{used.length} mã dùng làm ảnh chính</p>
                <ul className="space-y-1">
                  {used.slice(0, 3).map((product) => (
                    <li key={product.handle}>
                      <Link href={`/admin/hang-hoa/${product.handle}`} className="line-clamp-1 text-xs hover:text-primary">
                        {product.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending || !handle}
                  onClick={() => {
                    startTransition(async () => {
                      const result = await assignPrimaryImage(handle, image)
                      setMessage(result.message)
                      if (result.ok) router.refresh()
                    })
                  }}
                >
                  Đặt làm ảnh chính
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
