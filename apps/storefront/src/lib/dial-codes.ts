export const dialCodes = [
  { code: "84", name: "Việt Nam" },
  { code: "1", name: "Mỹ, Canada" },
  { code: "81", name: "Nhật Bản" },
  { code: "82", name: "Hàn Quốc" },
  { code: "86", name: "Trung Quốc" },
  { code: "886", name: "Đài Loan" },
  { code: "852", name: "Hồng Kông" },
  { code: "853", name: "Ma Cao" },
  { code: "65", name: "Singapore" },
  { code: "60", name: "Malaysia" },
  { code: "66", name: "Thái Lan" },
  { code: "62", name: "Indonesia" },
  { code: "63", name: "Philippines" },
  { code: "855", name: "Campuchia" },
  { code: "856", name: "Lào" },
  { code: "95", name: "Myanmar" },
  { code: "61", name: "Úc" },
  { code: "64", name: "New Zealand" },
  { code: "44", name: "Anh" },
  { code: "49", name: "Đức" },
  { code: "33", name: "Pháp" },
  { code: "39", name: "Ý" },
  { code: "34", name: "Tây Ban Nha" },
  { code: "31", name: "Hà Lan" },
  { code: "41", name: "Thụy Sĩ" },
  { code: "46", name: "Thụy Điển" },
  { code: "7", name: "Nga" },
  { code: "91", name: "Ấn Độ" },
  { code: "971", name: "UAE" },
  { code: "966", name: "Ả Rập Xê Út" },
] as const

export function composeDialTarget(dial: string, national: string) {
  let digits = national.replace(/\D/g, "")
  if (dial !== "1") digits = digits.replace(/^0+/, "")
  return `+${dial}${digits}`
}

export function formatDial(dial: string, national: string) {
  let digits = national.replace(/\D/g, "")
  if (dial !== "1") digits = digits.replace(/^0+/, "")
  return `+${dial} ${digits}`.trim()
}

export function toStoredPhone(value: string) {
  const compact = value.trim().replace(/[^\d+]/g, "")
  const digits = compact.replace(/\D/g, "")
  if (!digits) return null
  const explicit = compact.startsWith("+")

  if (!explicit && /^0\d{9}$/.test(digits)) return digits

  if (digits.startsWith("84") && (explicit || digits.length > 10)) {
    let rest = digits.slice(2)
    if (rest.startsWith("0")) rest = rest.slice(1)
    return /^\d{9}$/.test(rest) ? `0${rest}` : null
  }

  if (!explicit || digits.length < 8 || digits.length > 15) return null
  return `+${digits}`
}
