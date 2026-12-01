"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import type { HeroSlide } from "@/lib/hero"
import { Button } from "@/components/ui/button"

const hold = 6500

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [from, setFrom] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [played, setPlayed] = useState(false)
  const [motion, setMotion] = useState(true)
  const indexRef = useRef(0)
  const slidesRef = useRef(slides)
  slidesRef.current = slides
  const slide = slides[index] ?? slides[0]

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => setMotion(!media.matches)
    apply()
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [])

  useEffect(() => {
    if (!motion) return
    const timer = window.setTimeout(() => go(indexRef.current + 1, 1), hold)
    return () => window.clearTimeout(timer)
  }, [index, motion])

  function go(next: number, dir: 1 | -1) {
    const count = slidesRef.current.length
    const normalized = (next + count) % count
    if (normalized === indexRef.current) return
    setFrom(indexRef.current)
    setDirection(dir)
    setPlayed(true)
    indexRef.current = normalized
    setIndex(normalized)
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-[0_24px_60px_-30px_rgba(80,10,10,0.7)]">
      <div className="absolute inset-0">
        {slides.map((item, itemIndex) => {
          const active = itemIndex === index
          const under = played && itemIndex === from && from !== index
          if (!active && !under) return null
          const clip = motion && played && active ? (direction === 1 ? "hero-clip-next" : "hero-clip-prev") : ""
          return (
            <div key={`${item.image}-${itemIndex}`} className={`absolute inset-0 ${clip}`} style={{ zIndex: active ? 2 : 1 }}>
              <Image
                src={item.image}
                alt=""
                fill
                priority={itemIndex === 0}
                sizes="(max-width: 1280px) 100vw, 1200px"
                className={`object-cover ${motion ? "hero-drift" : ""}`}
              />
            </div>
          )
        })}
      </div>
      <div className="absolute inset-0 z-[3] bg-gradient-to-r from-black/80 via-black/50 to-black/15" />
      <div className="relative z-10 flex min-h-[420px] flex-col justify-end gap-4 p-6 sm:p-10 md:min-h-[480px] md:max-w-xl">
        <div key={slide.kicker} className="flex flex-col gap-4">
          <p className="hero-line text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">{slide.kicker}</p>
          <h1
            className="hero-line text-3xl leading-tight font-semibold text-balance sm:text-5xl"
            style={{ animationDelay: "80ms" }}
          >
            {slide.title}
          </h1>
          <p className="hero-line max-w-md text-sm leading-6 text-white/80" style={{ animationDelay: "160ms" }}>
            {slide.text}
          </p>
          <div className="hero-line flex flex-wrap items-center gap-3" style={{ animationDelay: "240ms" }}>
            <Button nativeButton={false} render={<Link href={slide.href} />}>
              {slide.cta}
            </Button>
            {slide.guideLabel ? (
              <Button
                nativeButton={false}
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                render={<Link href={slide.guideHref} />}
              >
                {slide.guideLabel}
              </Button>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          {slides.map((item, itemIndex) => {
            const active = itemIndex === index
            return (
              <button
                key={item.kicker}
                type="button"
                aria-label={item.kicker}
                aria-current={active ? "true" : undefined}
                onClick={() => go(itemIndex, itemIndex > index ? 1 : -1)}
                style={{
                  width: active ? 36 : 10,
                  height: 10,
                  backgroundColor: "rgba(255,255,255,0.38)",
                  colorScheme: "only light",
                  forcedColorAdjust: "none",
                }}
                className="relative appearance-none overflow-hidden rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.55)]"
              >
                {active ? (
                  <span
                    className={motion ? "hero-progress absolute inset-0 bg-white" : "absolute inset-0 bg-white"}
                  />
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
