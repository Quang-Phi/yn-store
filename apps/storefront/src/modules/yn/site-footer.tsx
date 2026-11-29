import Link from "next/link"

const policyLinks = [
  ["Chính sách đổi trả và bảo hành", "/pages/chinh-sach-bao-hanh-doi-tra"],
  ["Hướng dẫn đặt hàng", "/pages/huong-dan-dat-hang"],
  ["Chính sách vận chuyển", "/pages/chinh-sach-van-chuyen"],
  ["Chính sách thanh toán", "/pages/chinh-sach-thanh-toan"],
  ["Giới thiệu", "/pages/gioi-thieu"],
  ["Liên hệ", "/pages/thong-tin-lien-he"],
  ["Điều khoản dịch vụ", "/pages/dieu-khoan-dich-vu"],
  ["Chính sách bảo mật", "/pages/chinh-sach-bao-mat"],
] as const

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-foreground text-background">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div className="space-y-2 text-sm">
          <p className="font-semibold">YN Store</p>
          <a className="block hover:underline" href="tel:0901437001">
            0901 437 001
          </a>
          <a className="block hover:underline" href="mailto:support@ynstore.vn">
            support@ynstore.vn
          </a>
          <a
            className="block hover:underline"
            href="http://online.gov.vn/Home/WebDetails/137478"
            target="_blank"
            rel="noreferrer"
          >
            Đã thông báo Bộ Công Thương
          </a>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Chính sách</p>
          {policyLinks.map(([label, href]) => (
            <Link key={href} href={href} className="block text-background/80 hover:underline">
              {label}
            </Link>
          ))}
        </div>
        <div className="space-y-2 text-sm text-background/80">
          <p className="font-semibold text-background">Ghi chú bản dựng</p>
          <p>
            Sản phẩm trên trang là dữ liệu mẫu để đi luồng giao diện. Giá, tồn và đơn hàng sẽ
            nối Medusa ở bước sau.
          </p>
        </div>
      </div>
    </footer>
  )
}
