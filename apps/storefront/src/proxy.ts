import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse, type NextRequest } from "next/server"

const cookieName = "yn_staff"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === "/admin/vao") return NextResponse.next()
  const token = request.cookies.get(cookieName)?.value ?? ""
  if (token && (await sessionOpen(token))) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = "/admin/vao"
  return NextResponse.rewrite(url)
}

async function sessionOpen(token: string) {
  try {
    const raw = JSON.parse(await readFile(path.join(process.cwd(), "src/data/staff.json"), "utf8")) as {
      sessions?: { tokenHash?: string; expiresAt?: string }[]
    }
    const hash = createHash("sha256").update(token).digest("hex")
    const now = Date.now()
    return (raw.sessions ?? []).some((item) => item.tokenHash === hash && Date.parse(item.expiresAt ?? "") > now)
  } catch {
    return false
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
}
