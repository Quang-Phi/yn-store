"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

const previewCount = 6

export function SpecSheet({ summary, specs }: { summary: string; specs: { label: string; value: string }[] }) {
  const [open, setOpen] = useState(false)
  const shown = open ? specs : specs.slice(0, previewCount)
  const hidden = Math.max(0, specs.length - previewCount)

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold tracking-tight">Thông số kỹ thuật</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{summary}</p>
      <dl className="mt-4 overflow-hidden rounded-2xl border bg-card">
        {shown.map((fact) => (
          <div key={fact.label} className="grid border-b last:border-b-0 sm:grid-cols-[220px_minmax(0,1fr)]">
            <dt className="bg-muted/70 px-4 py-3 text-sm text-muted-foreground">{fact.label}</dt>
            <dd className="px-4 py-3 text-sm">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {hidden > 0 ? (
        <div className="mt-3 text-center">
          <Button type="button" variant="outline" onClick={() => setOpen((value) => !value)}>
            {open ? "Thu gọn" : `Xem toàn bộ ${specs.length} thông số`}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
