import type { Metadata } from "next"

import { PcBuilder } from "@/modules/yn/pc-builder"

export const metadata: Metadata = { title: "Xây dựng cấu hình PC" }

export default function PcBuilderPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PcBuilder />
    </div>
  )
}
