import nodemailer from "nodemailer"

import { readEmailSettings } from "@/lib/settings"

const esmsUrl = "https://rest.esms.vn/MainService.svc/json/SendMultipleMessage_V4_post_json/"

type Delivery =
  | { ok: true; exposeCode: boolean }
  | { ok: false; message: string }

export function smsBody(template: string, code: string) {
  if (template.includes("{CODE}")) return template.replaceAll("{CODE}", code)
  return template.replace("CODE", code)
}

export async function deliverCode(input: {
  channel: "email" | "phone"
  target: string
  code: string
  requestId: string
}): Promise<Delivery> {
  if (process.env.OTP_DELIVERY === "skip") return { ok: true, exposeCode: true }
  if (input.channel === "phone" && !/^0\d{9}$/.test(input.target)) {
    return { ok: false, message: "Mã qua tin nhắn chỉ gửi tới số Việt Nam. Hãy dùng email." }
  }
  if (input.channel === "email") return sendEmail(input.target, input.code)
  return sendSms(input.target, input.code, input.requestId)
}

async function sendEmail(to: string, code: string): Promise<Delivery> {
  const account = await mailAccount()
  if (!account) {
    return { ok: false, message: "Cửa hàng chưa nối hộp thư gửi mã. Hãy dùng số điện thoại hoặc báo cửa hàng." }
  }
  try {
    const transport = nodemailer.createTransport({
      host: account.host,
      port: account.port,
      secure: account.port === 465,
      auth: { user: account.user, pass: account.password },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    })
    await transport.sendMail({
      from: `${account.fromName} <${account.fromEmail}>`,
      replyTo: account.replyTo,
      to,
      subject: "Mã xác nhận YN Store",
      text: `Mã xác nhận YN Store của bạn là ${code}.\nMã có hiệu lực 10 phút và chỉ dùng một lần.\nNếu bạn không yêu cầu mã này, hãy bỏ qua thư.`,
    })
    return { ok: true, exposeCode: false }
  } catch (error) {
    console.error("smtp", error instanceof Error ? error.message : "send failed")
    return { ok: false, message: "Chưa gửi được thư. Kiểm tra địa chỉ hoặc thử lại sau." }
  }
}

async function sendSms(phone: string, code: string, requestId: string): Promise<Delivery> {
  const apiKey = process.env.ESMS_API_KEY?.trim() ?? ""
  const secretKey = process.env.ESMS_SECRET_KEY?.trim() ?? ""
  const brandname = process.env.ESMS_BRANDNAME?.trim() ?? ""
  if (!apiKey || !secretKey || !brandname) {
    return { ok: false, message: "Cửa hàng chưa nối tin nhắn. Hãy dùng email hoặc báo cửa hàng." }
  }
  const template = process.env.ESMS_TEMPLATE?.trim() || "CODE la ma xac nhan YN Store cua ban"
  const content = smsBody(template, code).slice(0, 160)
  try {
    const response = await fetch(esmsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ApiKey: apiKey,
        SecretKey: secretKey,
        Phone: phone,
        Content: content,
        Brandname: brandname,
        SmsType: "2",
        IsUnicode: "0",
        Sandbox: process.env.ESMS_SANDBOX === "1" ? "1" : "0",
        RequestId: requestId.slice(0, 50),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    const body = (await response.json().catch(() => null)) as { CodeResult?: string | number } | null
    if (String(body?.CodeResult) === "100") return { ok: true, exposeCode: false }
    console.error("esms", body?.CodeResult ?? response.status)
    return { ok: false, message: "Chưa gửi được mã tới số này. Thử lại sau ít phút." }
  } catch (error) {
    console.error("esms", error instanceof Error ? error.message : "send failed")
    return { ok: false, message: "Chưa gửi được mã tới số này. Thử lại sau ít phút." }
  }
}

async function mailAccount() {
  let saved: Awaited<ReturnType<typeof readEmailSettings>> | null = null
  try {
    saved = await readEmailSettings()
  } catch {
    saved = null
  }
  const host = process.env.SMTP_HOST?.trim() || saved?.host || ""
  const user = process.env.SMTP_USER?.trim() || saved?.user || ""
  const password = process.env.SMTP_PASSWORD?.trim() || ""
  const port = Number(process.env.SMTP_PORT) || saved?.port || 587
  const fromEmail = process.env.SMTP_FROM?.trim() || saved?.fromEmail || ""
  if (!host || !user || !password || !fromEmail) return null
  return {
    host,
    user,
    password,
    port,
    fromEmail,
    fromName: saved?.fromName || "YN Store",
    replyTo: saved?.replyTo || fromEmail,
  }
}
