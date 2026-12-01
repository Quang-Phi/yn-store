"use client"

import { useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { saveHeroSlides } from "@/lib/hero-actions"
import { blankHeroSlide, type HeroSlide } from "@/lib/hero"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
const area = "mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm"

export function BannerForm({ initial, media }: { initial: HeroSlide[]; media: string[] }) {
  const [slides, setSlides] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const images = media.length > 0 ? media : ["/media/setup.jpg"]

  function update(index: number, patch: Partial<HeroSlide>) {
    setSlides((current) => current.map((slide, itemIndex) => (itemIndex === index ? { ...slide, ...patch } : slide)))
  }

  function move(index: number, direction: -1 | 1) {
    setSlides((current) => {
      const next = index + direction
      if (next < 0 || next >= current.length) return current
      const copy = [...current]
      const [item] = copy.splice(index, 1)
      copy.splice(next, 0, item)
      return copy
    })
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await saveHeroSlides(slides)
          setMessage(result.message)
        })
      }}
    >
      {slides.map((slide, index) => (
        <fieldset key={`${slide.image}-${index}`} className="rounded-2xl border bg-card p-4">
          <legend className="px-1 text-sm font-semibold">Banner {index + 1}</legend>
          <div className="grid gap-4 md:grid-cols-[180px_1fr]">
            <img src={slide.image} alt="" className="h-28 w-full rounded-xl object-cover" />
            <div className="grid gap-3">
              <label className="block text-sm">
                Hình
                <select value={slide.image} onChange={(event) => update(index, { image: event.target.value })} className={field}>
                  {images.includes(slide.image) ? null : <option value={slide.image}>{slide.image}</option>}
                  {images.map((image) => (
                    <option key={image} value={image}>
                      {image.replace("/media/", "")}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  Nhãn nhỏ
                  <input value={slide.kicker} onChange={(event) => update(index, { kicker: event.target.value })} className={field} />
                </label>
                <label className="block text-sm">
                  Tiêu đề
                  <input value={slide.title} onChange={(event) => update(index, { title: event.target.value })} className={field} />
                </label>
              </div>
              <label className="block text-sm">
                Mô tả
                <textarea value={slide.text} rows={2} onChange={(event) => update(index, { text: event.target.value })} className={area} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  Chữ nút chính
                  <input value={slide.cta} onChange={(event) => update(index, { cta: event.target.value })} className={field} />
                </label>
                <label className="block text-sm">
                  Đường dẫn nút chính
                  <input value={slide.href} onChange={(event) => update(index, { href: event.target.value })} className={field} />
                </label>
                <label className="block text-sm">
                  Chữ nút phụ
                  <input value={slide.guideLabel} onChange={(event) => update(index, { guideLabel: event.target.value })} className={field} />
                </label>
                <label className="block text-sm">
                  Đường dẫn nút phụ
                  <input value={slide.guideHref} onChange={(event) => update(index, { guideHref: event.target.value })} className={field} />
                </label>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}>
              Lên
            </Button>
            <Button type="button" variant="outline" disabled={index === slides.length - 1} onClick={() => move(index, 1)}>
              Xuống
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={slides.length === 1}
              onClick={() => setSlides((current) => current.filter((_, itemIndex) => itemIndex !== index))}
            >
              Xóa banner
            </Button>
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={slides.length >= 6}
          onClick={() => setSlides((current) => [...current, blankHeroSlide(images[0])])}
        >
          Thêm banner
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu" : "Lưu banner"}
        </Button>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
    </form>
  )
}
