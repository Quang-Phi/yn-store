"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { readAddresses, writeAddresses, type SavedAddress } from "@/lib/address-book"
import { cities } from "@/lib/checkout-policy"
import { updateProfile } from "@/lib/account-session"

export function AccountProfile({ name, email, phone }: { name: string; email: string; phone: string }) {
  const router = useRouter()
  const [fullName, setFullName] = useState(name)
  const [mobile, setMobile] = useState(phone)
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [rows, setRows] = useState<SavedAddress[]>([])
  const [form, setForm] = useState<{ name: string; phone: string; city: string; district: string; address: string }>({
    name,
    phone,
    city: cities[0],
    district: "",
    address: "",
  })

  useEffect(() => {
    setRows(readAddresses())
  }, [])

  async function saveProfile(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setMessage("")
    const result = await updateProfile({ name: fullName, phone: mobile })
    setPending(false)
    setMessage(result.message)
    if (result.ok) router.refresh()
  }

  function saveAddress(event: FormEvent) {
    event.preventDefault()
    const next = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      phone: form.phone.replace(/\D/g, ""),
      city: form.city,
      district: form.district.trim(),
      address: form.address.trim(),
    }
    if (next.name.length < 2 || next.district.length < 2 || next.address.length < 8) {
      setMessage("Địa chỉ cần họ tên, phường xã và số nhà.")
      return
    }
    const saved = [next, ...rows].slice(0, 8)
    writeAddresses(saved)
    setRows(saved)
    setForm((current) => ({ ...current, district: "", address: "" }))
    setMessage("Đã lưu địa chỉ trên trình duyệt này.")
  }

  function removeAddress(id: string) {
    const saved = rows.filter((item) => item.id !== id)
    writeAddresses(saved)
    setRows(saved)
  }

  return (
    <div className="space-y-4">
      <form onSubmit={saveProfile} className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <h2 className="font-semibold">Hồ sơ</h2>
        <div className="mt-3 grid gap-3">
          <label className="text-sm">
            Họ tên
            <Input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1" autoComplete="name" />
          </label>
          <label className="text-sm">
            Email
            <Input value={email || "Chưa có email"} disabled className="mt-1" />
          </label>
          <label className="text-sm">
            Số điện thoại
            <Input value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1" inputMode="tel" autoComplete="tel" />
          </label>
          <Button type="submit" disabled={pending}>{pending ? "Đang lưu..." : "Lưu hồ sơ"}</Button>
        </div>
      </form>
      <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <h2 className="font-semibold">Sổ địa chỉ</h2>
        <p className="mt-1 text-sm text-muted-foreground">Địa chỉ lưu trên trình duyệt này và hiện ở bước giao nhận.</p>
        {rows.length === 0 ? <p className="mt-3 text-sm">Chưa lưu địa chỉ.</p> : (
          <ul className="mt-3 space-y-2">
            {rows.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 rounded-xl bg-muted px-3 py-2 text-sm">
                <span>{item.name} · {item.phone}<br />{item.address}, {item.district}, {item.city}</span>
                <button type="button" className="text-primary hover:underline" onClick={() => removeAddress(item.id)}>Xóa</button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={saveAddress} className="mt-4 grid gap-3">
          <label className="text-sm">
            Họ tên
            <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1" />
          </label>
          <label className="text-sm">
            Số điện thoại
            <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/\D/g, "").slice(0, 10) })} className="mt-1" inputMode="tel" />
          </label>
          <label className="text-sm">
            Tỉnh / thành phố
            <select value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="mt-1 h-10 w-full rounded-lg border bg-card px-3">
              {cities.map((city) => <option key={city}>{city}</option>)}
            </select>
          </label>
          <label className="text-sm">
            Phường / xã
            <Input value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} className="mt-1" />
          </label>
          <label className="text-sm">
            Số nhà, đường
            <Input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="mt-1" />
          </label>
          <Button type="submit" variant="outline">Thêm địa chỉ</Button>
        </form>
      </section>
      {message ? <p className="text-sm">{message}</p> : null}
    </div>
  )
}
