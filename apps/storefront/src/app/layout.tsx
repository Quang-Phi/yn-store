import type { Metadata } from "next"
import { Inter } from "next/font/google"

import "./globals.css"

const sans = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: {
    default: "YN Store",
    template: "%s | YN Store",
  },
  description: "Linh kiện máy tính, PC gaming, PC đồ họa và phụ kiện.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
