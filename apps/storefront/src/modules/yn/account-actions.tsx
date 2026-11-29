"use client"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/modules/yn/auth-provider"

export function AccountActions({ className }: { className?: string }) {
  const { openAuth } = useAuth()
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
