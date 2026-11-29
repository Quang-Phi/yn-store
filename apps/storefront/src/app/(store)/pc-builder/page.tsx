import type { Metadata } from "next"
import Link from "next/link"

import { builderSlots } from "@/data/catalog"

export const metadata: Metadata = { title: "Xây dựng cấu hình PC" }

export default function PcBuilderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Xây dựng cấu hình PC</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Chọn linh kiện theo từng vị trí. Bước sau sẽ kiểm socket, đời RAM, form case và công
        suất nguồn, rồi xuất PDF và Excel.
      </p>
      <ol className="mt-6 divide-y rounded-2xl border">
        {builderSlots.map((slot, index) => (
          <li key={slot.name} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-sm">
              <span className="mr-2 text-muted-foreground">{index + 1}.</span>
              {slot.name}
            </span>
            <Link href={slot.href} className="text-sm font-medium text-primary hover:underline">
              Chọn
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
