"use client"

import { useState } from "react"
import Image from "next/image"

import type { SampleProduct } from "@/data/catalog"
import { Button } from "@/components/ui/button"
import type { ProductFacts } from "@/lib/product-facts"

export function ProductStory({
  product,
  facts,
  image,
}: {
  product: SampleProduct
  facts: ProductFacts
  image?: string
}) {
  const [open, setOpen] = useState(false)
  const sections = [
    {
      id: "gioi-thieu",
      title: `Giới thiệu ${product.name}`,
      body: `${product.name} đang được YN Store niêm yết để xem cấu hình trước khi chốt. ${facts.summary} Hãng ghi trên trang là ${facts.brand}, mã hàng ${facts.sku}.`,
    },
    {
      id: "noi-bat",
      title: "Điểm cần xem trước khi mua",
      body:
        facts.highlights.length > 0
          ? facts.highlights.map((fact) => `${fact.label}: ${fact.value}`).join(". ") + "."
          : "Các thông số chi tiết nằm ở bảng bên dưới.",
    },
    {
      id: "bao-hanh",
      title: "Bảo hành và nhận hàng",
      body: `Thời hạn ghi với mã này là ${facts.warranty}. Tình trạng niêm yết: ${facts.availability}. Cửa hàng giao trong nội thành và kiểm tra cùng khách trước khi nhận. Đổi trả theo chính sách đang đăng trên trang.`,
    },
  ]

  function jump(id: string) {
    setOpen(true)
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 40)
  }

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold tracking-tight">Thông tin sản phẩm</h2>
      <nav className="mt-4 rounded-2xl border bg-card p-4" aria-label="Mục lục">
        <p className="text-sm font-semibold">Mục lục</p>
        <ol className="mt-2 space-y-1.5 text-sm">
          {sections.map((section, index) => (
            <li key={section.id}>
              <button type="button" className="text-left text-primary hover:underline" onClick={() => jump(section.id)}>
                {index + 1}. {section.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className={open ? "mt-4 space-y-6" : "relative mt-4 max-h-72 space-y-6 overflow-hidden"}>
        {sections.map((section) => (
          <article key={section.id} id={section.id} className="scroll-mt-[var(--site-header)]">
            <h3 className="font-semibold">{section.title}</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{section.body}</p>
          </article>
        ))}
        {image ? (
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#efeae3]">
            <Image src={image} alt="" fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover" />
          </div>
        ) : null}
        {open ? null : <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />}
      </div>
      <div className="mt-3 text-center">
        <Button type="button" variant="outline" onClick={() => setOpen((value) => !value)}>
          {open ? "Thu gọn" : "Xem thêm"}
        </Button>
      </div>
    </section>
  )
}
