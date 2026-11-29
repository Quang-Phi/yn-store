import Link from "next/link"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Không tìm thấy trang</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Đường dẫn không có trong cửa hàng, hoặc sản phẩm mẫu chưa có mã này.
      </p>
      <Link href="/" className="mt-4 inline-block text-sm font-medium text-primary">
        Về trang chủ
      </Link>
    </div>
  )
}
