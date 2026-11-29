"use client"

import { useState } from "react"
import Image from "next/image"

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0)
  const current = images[index] ?? images[0]
  if (!current) return null

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl border bg-[#efeae3] shadow-sm">
        <Image
          src={current}
          alt={alt}
          fill
          priority={index === 0}
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2">
          {images.map((src, item) => (
            <button
              key={`${src}-${item}`}
              type="button"
              aria-label={`Xem ảnh ${item + 1}`}
              aria-current={item === index}
              onClick={() => setIndex(item)}
              className={`relative size-16 overflow-hidden rounded-xl border bg-[#efeae3] sm:size-20 ${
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
