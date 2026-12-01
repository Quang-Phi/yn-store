# YN Store

Storefront Next.js cho cửa hàng linh kiện và PC. Hồ sơ nghiệp vụ nằm ở [YNSTORE.md](./YNSTORE.md). Framework backend là Next.js. PostgreSQL giữ đơn, giữ hàng, tồn và tài khoản khi có `DATABASE_URL`. Chưa có biến này thì máy dev vẫn ghi sổ vào file. Sản phẩm trên web là dữ liệu mẫu.

## Chạy giao diện

Cần Node.js 22.

```bash
cd apps/storefront
npm install
npm run dev
```

Mở http://localhost:4187

## Luồng bán

Giỏ chưa giữ hàng. Khách điền thông tin giao nhận, xem lại ở bước xác nhận, rồi bấm Đặt hàng. Lúc đó sổ bán giữ đủ số lượng của mọi dòng hoặc không giữ dòng nào, và cùng một lần bấm không tạo hai đơn. Tiền mặt thu khi nhận. Chuyển khoản giữ hàng 24 giờ; hết hạn hoặc hủy trước khi giao thì nhả phần đang giữ. Khi đơn chuyển sang đang giao, số trong kho mới giảm. Đăng ký và quên mật khẩu gửi mã 6 số. Thư đi qua SMTP với `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` và `SMTP_FROM` (máy chủ và tài khoản trong trang quản trị cũng được dùng khi biến máy chủ để trống). Tin nhắn đi qua eSMS với `ESMS_API_KEY`, `ESMS_SECRET_KEY`, `ESMS_BRANDNAME` và mẫu `ESMS_TEMPLATE` có chữ `CODE`. Chưa có các biến này thì form báo chưa gửi được, không hiện mã. Tài khoản đã đăng nhập xem đơn và đổi mật khẩu ở `/accounts`.

Khu `/admin` hỏi mật khẩu lần đầu mở, rồi nhớ phiên trên máy này. Chủ cửa hàng sửa được hàng, tồn, ảnh, đơn (ghi chú và in), mã giảm, đánh giá, trang chính sách, tin tức, trang chủ, banner, menu, màu, thông tin cửa hàng và thư. Mật khẩu quản trị nằm trong file cục bộ, không đưa lên git.

Khi chạy nhiều máy chủ, đặt `DATABASE_URL` trỏ tới PostgreSQL (Neon hoặc Postgres 16). Mọi lần ghi sổ nằm trong một transaction và khóa lẫn nhau. Không có `DATABASE_URL` thì bản nhiều máy chủ không ghi được file, nên từ chối xác nhận đơn và không báo đã giữ hàng.

```bash
DATABASE_URL=postgres://ynstore:ynstore@127.0.0.1:5432/ynstore
```
