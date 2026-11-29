import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { builderSlots } from "@/data/catalog"

export const metadata: Metadata = { title: "Xây dựng cấu hình PC" }

export default function PcBuilderPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Xây dựng cấu hình PC
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Chọn linh kiện theo từng vị trí. Bước sau sẽ kiểm socket, đời RAM, form case và công
          suất nguồn, rồi xuất PDF và Excel.
        </p>
      </div>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {builderSlots.map((slot, index) => (
          <li
            key={slot.name}
            className="group flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40"
          >
            <Image
              src={slot.image}
              alt=""
              width={64}
              height={64}
              className="size-16 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{index + 1}</p>
              <p className="truncate font-medium">{slot.name}</p>
            </div>
            <Link href={slot.href} className="text-sm font-medium text-primary hover:underline">
              Chọn
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
