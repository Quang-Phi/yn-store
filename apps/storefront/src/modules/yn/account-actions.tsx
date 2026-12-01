"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/modules/yn/auth-provider"

export function AccountActions({ className }: { className?: string }) {
  const { openAuth, viewer, logout } = useAuth()
  if (viewer) {
    return (
      <div className={className}>
        <Link href="/accounts" className="px-2 text-sm hover:text-primary">
          {viewer.name}
        </Link>
        <Button type="button" variant="ghost" onClick={logout}>
          Đăng xuất
        </Button>
      </div>
    )
  }
  return (
    <div className={className}>
      <Button type="button" variant="ghost" onClick={() => openAuth("login")}>
        Đăng nhập
      </Button>
      <Button type="button" variant="outline" onClick={() => openAuth("register")}>
        Đăng ký
      </Button>
    </div>
  )
}
