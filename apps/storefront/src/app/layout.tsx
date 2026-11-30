import type { Metadata } from "next"
import { Be_Vietnam_Pro } from "next/font/google"

import "./globals.css"

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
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
    <html
      lang="vi"
      className={`${sans.variable} h-full antialiased`}
      style={{ colorScheme: "only light" }}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
