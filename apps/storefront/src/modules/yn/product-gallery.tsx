"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

const SLIDE_MS = 480

const galleryMotion = `
@keyframes yn-gallery-in-next {
  from { transform: translateX(18%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
@keyframes yn-gallery-out-next {
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(-18%); opacity: 0; }
}
@keyframes yn-gallery-in-prev {
  from { transform: translateX(-18%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
@keyframes yn-gallery-out-prev {
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(18%); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .yn-gallery-slide { animation: none !important; }
}
`

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState<number | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (leaving == null) return
    const timer = window.setTimeout(() => setLeaving(null), SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [leaving, index])

  function go(next: number, dir: 1 | -1) {
    if (images.length < 2) return
    const normalized = (next + images.length) % images.length
    if (normalized === index) return
    setDirection(dir)
    setLeaving(index)
    setIndex(normalized)
    setTick((value) => value + 1)
  }

  function jump(next: number) {
    if (next === index) return
    const forward = (next - index + images.length) % images.length
    const backward = (index - next + images.length) % images.length
    go(next, forward <= backward ? 1 : -1)
  }

  const current = images[index]
  if (!current) return null

  return (
    <div>
      <style>{galleryMotion}</style>
      <div className="relative aspect-square overflow-hidden rounded-3xl border bg-[#efeae3] shadow-sm">
        {images.map((src, item) => {
          const active = item === index
          const exit = item === leaving
          if (!active && !exit) return null
          const motion =
            leaving == null
              ? undefined
              : active
                ? direction === 1
                  ? "yn-gallery-in-next"
                  : "yn-gallery-in-prev"
                : direction === 1
                  ? "yn-gallery-out-next"
                  : "yn-gallery-out-prev"
          return (
            <div
              key={`${item}-${active ? "in" : "out"}-${tick}`}
              className={`yn-gallery-slide absolute inset-0 ${active ? "z-10" : "z-0"}`}
              style={
                motion
                  ? { animation: `${motion} ${SLIDE_MS}ms cubic-bezier(0.22, 0.8, 0.24, 1) both` }
                  : undefined
              }
            >
              <Image
                src={src}
                alt={active ? alt : ""}
                fill
                priority={item === 0}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
          )
        })}
        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={() => go(index - 1, -1)}
              className="absolute top-1/2 left-3 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-md ring-1 ring-black/10 transition hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Ảnh sau"
              onClick={() => go(index + 1, 1)}
              className="absolute top-1/2 right-3 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-md ring-1 ring-black/10 transition hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2">
          {images.map((src, item) => (
            <button
              key={`${src}-${item}`}
              type="button"
              aria-label={`Xem ảnh ${item + 1}`}
              aria-current={item === index}
              onClick={() => jump(item)}
              className={`relative size-16 overflow-hidden rounded-xl border bg-[#efeae3] transition sm:size-20 ${
                item === index ? "border-primary ring-2 ring-primary" : "opacity-75 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
