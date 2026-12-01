# YN Store

Storefront Next.js cho cửa hàng linh kiện và PC. Hồ sơ nghiệp vụ nằm ở [YNSTORE.md](./YNSTORE.md). Backend Medusa chưa gắn. Sản phẩm trên web là dữ liệu mẫu.

## Chạy giao diện

Cần Node.js 22.

```bash
cd apps/storefront
npm install
npm run dev
```

Mở http://localhost:4187

## Luồng bán

Giỏ chưa giữ hàng. Khách điền thông tin giao nhận, xem lại ở bước xác nhận, rồi bấm Đặt hàng. Lúc đó sổ bán giữ đủ số lượng của mọi dòng hoặc không giữ dòng nào, và cùng một lần bấm không tạo hai đơn. Tiền mặt thu khi nhận. Chuyển khoản giữ hàng 24 giờ; hết hạn hoặc hủy trước khi giao thì nhả phần đang giữ. Khi đơn chuyển sang đang giao, số trong kho mới giảm. Đăng ký và quên mật khẩu dùng mã 6 số. Máy dev hiện mã trên form vì chưa nối email hoặc SMS. Bản nhiều máy chủ không ghi được sổ thì từ chối xác nhận đơn, không báo đã giữ hàng.
