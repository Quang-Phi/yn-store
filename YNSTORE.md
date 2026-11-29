# YNStore — hồ sơ để mở IDE và làm

Đọc từ trên xuống. Mục 1 đến mục 6 là site đang chạy, bóc từ HTML đã render, payload Nuxt và các chunk JS. Mục 7 trở đi là bản viết lại. Ai muốn gõ lệnh trước thì nhảy mục 9, nhưng đọc mục 5 trước khi copy hành vi cũ.

Nguồn đối chiếu cho phần nâng cấp: các trang công khai của GearVN, An Phát Computer và HACOM đã mở trong cùng đợt phân tích (trang chủ, danh mục, một trang PC, trang dựng máy, hướng dẫn mua, flash sale, trả góp).

---

## 0. Kết luận để khỏi chọn lại

| Việc | Chọn |
|---|---|
| Ngôn ngữ | TypeScript cho storefront, admin và module riêng |
| Khung bán hàng | Medusa v2. Giữ sản phẩm, biến thể, giỏ, đơn, khách, khuyến mãi, tồn, admin |
| Mặt tiền | Next.js trong monorepo `create-medusa-app --with-nextjs-starter` |
| Phần tự viết | Thuộc tính linh kiện, luật lắp máy, dựng PC, báo giá, flash sale, trang chủ theo khối |
| CSDL | PostgreSQL. Redis theo mặc định của Medusa khi chạy worker |
| Tiền | VND, giá đã gồm thuế, một kênh bán |
| Không dùng làm lõi | Haravan, Sapo, Shopify, Saleor |

GearVN đang ở mô hình Haravan (`/products`, `/collections`, `/pages`, ảnh trên `product.hstatic.net`). Phần khách dùng khi dựng máy, lọc CPU theo cache/nhân/xung, bảng bảo hành từng linh kiện là phần họ viết thêm. YNStore sống nhờ đúng phần đó, nên không nhét vào sàn khóa checkout.

---

## 1. Hệ đang chạy

Ba ứng dụng:

1. Storefront Nuxt `4.0.3`, Vue 3, TypeScript, Tailwind, Apollo Client, Reka UI, Yup, Nitro làm BFF.
2. Saleor Core, Python/Django, GraphQL, PostgreSQL. Trong cụm Kubernetes dịch vụ tên `svc-yns-saleor-api.ynstore-vn-prod.svc.cluster.local`.
3. Saleor Dashboard, React, là admin. Nhân viên không có admin riêng của YNStore.

Trình duyệt không gọi thẳng Saleor. Mọi giỏ và tài khoản đi qua `/api/...` của Nitro, Nitro gọi GraphQL.

Giỏ khách nằm ở `localStorage`:

- `ynstore_checkout_id`
- `ynstore_checkout_token`

Đăng nhập xong gọi `/api/accounts/cart-synchronize` để gộp giỏ.

Giá là gross VND. Giá `0` trên thẻ hiện chữ **Liên hệ** và không có nút giỏ. Mô tả sản phẩm và trang CMS là JSON Editor.js trong field Saleor `description` / `content`.

Payload trang chủ (đã unflatten) có 8 menu, khoảng 378 thực thể sản phẩm trong cache Apollo của lần render đó, và 6 khối sản phẩm trang chủ vẽ tối đa 20 thẻ mỗi tab. HTML trang chủ chứa 374 link `/products/...` khác nhau.

---

## 2. Sơ đồ trang

Router khai báo 27 route. Bốn route là đồ thừa của dev, không đưa sang bản mới: `/test`, `/cart%20copy`, `/components`, `/products/1`.

```mermaid
flowchart TD
  home["/ Trang chủ"]
  cat["/categories/:slug"]
  danh["/danh-muc/:slug"]
  prodList["/products?search"]
  pdp["/products/:slug"]
  cart["/cart"]
  pc["/pc-builder"]
  cms["/pages/:slug"]
  status["/order-status/:slug"]
  login["/accounts/login"]
  acc["/accounts"]

  home --> cat
  home --> danh
  home --> pdp
  home --> prodList
  home --> cart
  home --> pc
  home --> cms
  home --> login
  cat --> pdp
  danh --> cat
  prodList --> pdp
  pdp --> cart
  pc --> cart
  cart --> status
  login --> acc
  acc --> cart
```

`/danh-muc/:slug` không phải một danh mục Saleor. Nó mở cùng component danh sách với `/categories/:slug`, nhưng slug bị tra trong một map 126 phần tử viết cứng trong JS. Map trả về `category_slug` thật và `filters`. Không có dòng trong map thì trang vẫn mở, tiêu đề là chính slug, và danh mục bị hỏi cũng là slug đó.

`/collections/:slug` có route. Menu đã bóc không trỏ vào đó. Giữ một trang collection ở bản mới chỉ khi dữ liệu Saleor còn collection đang dùng.

```mermaid
flowchart TD
  login["/accounts/login"]
  reg["/accounts/register"]
  verify["/accounts/verify?email&token"]
  forgot["/accounts/forgot-password"]
  reset["/accounts/reset-password?token"]
  acc["/accounts"]
  profile["/accounts/profile"]
  addr["/accounts/addresses"]
  orders["/accounts/orders"]
  pass["/accounts/change-password"]
  wish["/accounts/wishlist"]
  cart["/cart"]

  login --> acc
  login --> forgot
  forgot --> reset
  reg --> verify
  acc --> profile
  acc --> addr
  acc --> orders
  acc --> pass
  acc --> cart
  wish -.-> acc
```

`/accounts/wishlist` có route và có UI, nhưng không có trong menu tài khoản. Hàm tải danh sách trong bundle gán mảng rỗng. Nút xóa chỉ lọc mảng local. Nút thêm giỏ chỉ hiện toast, không gọi API giỏ. Coi là trang dở, không phải tính năng đang bán.

---

## 3. Khung dùng chung mọi trang

### 3.1 Thanh trên, chỉ từ `lg` trở lên

Ẩn trên mobile (`hidden lg:block`).

| Chỗ bấm | Đi tới |
|---|---|
| Chữ chính sách bảo hành | `/pages/chinh-sach-bao-hanh-doi-tra` |
| Nút Xây dựng cấu hình PC | `/pc-builder` |
| Số `0901437001` | `tel:0901437001` |

### 3.2 Header desktop

| Chỗ | Hành vi |
|---|---|
| Logo | `/` |
| Ô tìm | Gõ xong debounce gọi `GET /api/products/search`. Một dòng gợi ý sang `/products/:slug`. Dòng "Xem thêm N sản phẩm" sang `/products?search=`. Nút chữ "Tìm kiếm" không gắn hàm |
| Giỏ | Rê chuột mở hộp. Dòng trong hộp sang trang sản phẩm. X xóa dòng tại chỗ. "Xem giỏ hàng" sang `/cart`. Icon giỏ có id để ảnh bay tới: `#ynstore-cart` |
| Chưa đăng nhập | Đăng nhập `/accounts/login`, Đăng ký `/accounts/register` |
| Đã đăng nhập | Tổng quan `/accounts`, đơn `/accounts/orders`, địa chỉ `/accounts/addresses`, đăng xuất gọi `/api/accounts/logout` |

### 3.3 Header mobile

Chỉ logo, ô tìm, icon giỏ `#ynstore-cart-mobile`. Không có mega menu 7 nhánh. Không có icon tài khoản. Muốn đăng nhập trên điện thoại thì vào giỏ, chỗ địa chỉ có sẵn sẽ đẩy qua login khi cần.

### 3.4 Mega menu, chỉ desktop

Bảy chữ cấp một là để rê, không phải link đi ngay. "Xem tất cả" và từng dòng con mới là link. Cây đầy đủ ở mục 4.

### 3.5 Chân trang

Có trên mọi trang.

| Chỗ | Đích |
|---|---|
| Điện thoại | `tel:0901437001` |
| Email | `mailto:support@ynstore.vn` |
| Messenger | `https://www.messenger.com/` |
| YouTube | `https://youtube.com` |
| Instagram | `https://instagram.com` |
| VHTTECH | `https://vhttech.com` |
| Đã thông báo Bộ Công Thương | `http://online.gov.vn/Home/WebDetails/137478` |
| Chính sách đổi trả và bảo hành | `/pages/chinh-sach-bao-hanh-doi-tra` |
| Hướng dẫn đặt hàng | `/pages/huong-dan-dat-hang` |
| Chính sách vận chuyển | `/pages/chinh-sach-van-chuyen` |
| Chính sách thanh toán | `/pages/chinh-sach-thanh-toan` |
| Giới thiệu | `/pages/gioi-thieu` |
| Liên hệ | `/pages/thong-tin-lien-he` |
| Điều khoản dịch vụ | `/pages/dieu-khoan-dich-vu` |
| Chính sách bảo mật | `/pages/chinh-sach-bao-mat` |

YouTube và Instagram trong HTML đang trỏ trang chủ mạng đó, không phải kênh của shop. Khi làm lại, điền URL kênh thật hoặc bỏ icon.

---

## 4. Menu và từng trang

### 4.1 Cây menu `navbar`

Menu `navbar`, slug gốc `navbar`. Đích ghi dạng path. Đường trên mục cha là đích của chữ "Xem tất cả" trong bảng con. Chữ cấp một trên thanh menu chỉ để rê chuột.

- PC/Máy bàn -> /categories/pc-desktop
  - PC YNStore -> /categories/pc-ynstore
    - PC < 10 triệu -> /danh-muc/pc-ynstore-duoi-10-trieu
    - PC 10-12 triệu -> /danh-muc/pc-ynstore-10-12-trieu
    - PC 12-15 triệu -> /danh-muc/pc-ynstore-12-15-trieu
    - PC 15-20 triệu -> /danh-muc/pc-ynstore-15-20-trieu
    - PC 20-30 triệu -> /danh-muc/pc-ynstore-20-30-trieu
    - PC 30-40 triệu -> /danh-muc/pc-ynstore-30-40-trieu
    - PC 40-50 triệu -> /danh-muc/pc-ynstore-40-50-trieu
    - PC > 50 triệu -> /danh-muc/pc-ynstore-lon-hon-50-trieu
  - PC Gaming -> /danh-muc/pc-gaming
    - PC Gaming 10-15 triệu -> /danh-muc/pc-gaming-10-15-trieu
    - PC Gaming 15-20 triệu -> /danh-muc/pc-gaming-15-20-trieu
    - PC Gaming 20-30 triệu -> /danh-muc/pc-gaming-20-30-trieu
    - PC Gaming 30-40 triệu -> /danh-muc/pc-gaming-30-40-trieu
    - PC Gaming 40-50 triệu -> /danh-muc/pc-gaming-40-50-trieu
    - PC Gaming > 50 triệu -> /danh-muc/pc-gaming-lon-hon-50-trieu
  - PC Văn phòng -> /danh-muc/pc-van-phong
    - PC Văn phòng < 10 triệu -> /danh-muc/pc-van-phong-duoi-10-trieu
    - PC Văn phòng 10-15 triệu -> /danh-muc/pc-van-phong-10-15-trieu
    - PC Văn phòng 15-20 triệu -> /danh-muc/pc-van-phong-15-20-trieu
    - PC Văn phòng > 20 triệu -> /danh-muc/pc-van-phong-lon-hon-20-trieu
  - PC Đồ họa -> /danh-muc/pc-do-hoa
    - PC Đồ họa 10-15 triệu -> /danh-muc/pc-do-hoa-10-15-trieu
    - PC Đồ họa 15-20 triệu -> /danh-muc/pc-do-hoa-15-20-trieu
    - PC Đồ họa 20-30 triệu -> /danh-muc/pc-do-hoa-20-30-trieu
    - PC Đồ họa 30-40 triệu -> /danh-muc/pc-do-hoa-30-40-trieu
    - PC Đồ họa 40-50 triệu -> /danh-muc/pc-do-hoa-40-50-trieu
    - PC Đồ họa > 50 triệu -> /danh-muc/pc-do-hoa-lon-hon-50-trieu
- Linh kiện máy tính -> /categories/linh-kien-may-tinh
  - CPU Intel -> /categories/cpu-intel
    - Intel Core i3 -> /danh-muc/cpu-intel-core-i3
    - Intel Core i5 -> /danh-muc/cpu-intel-core-i5
    - Intel Core i7 -> /danh-muc/cpu-intel-core-i7
    - Intel Core i9 -> /danh-muc/cpu-intel-core-i9
    - Socket 1700 -> /danh-muc/cpu-intel-socket-1700
    - Socket 1200 -> /danh-muc/cpu-intel-socket-1200
    - Socket 1851 -> /danh-muc/cpu-intel-socket-1851
    - Thế hệ 12 -> /danh-muc/cpu-intel-12th-gen
    - Thế hệ 13 -> /danh-muc/cpu-intel-13th-gen
    - Thế hệ 14 -> /danh-muc/cpu-intel-14th-gen
  - CPU AMD -> /categories/cpu-amd
    - AMD Ryzen 3 -> /danh-muc/cpu-amd-ryzen-3
    - AMD Ryzen 5 -> /danh-muc/cpu-amd-ryzen-5
    - AMD Ryzen 7 -> /danh-muc/cpu-amd-ryzen-7
    - AMD Ryzen 9 -> /danh-muc/cpu-amd-ryzen-9
    - Socket AM4 -> /danh-muc/cpu-amd-socket-am4
    - Socket AM5 -> /danh-muc/cpu-amd-socket-am5
    - 4th Gen (Zen 3) -> /danh-muc/cpu-amd-generation-amd-ryzen-4th-gen
    - 5th Gen (Zen 4) -> /danh-muc/cpu-amd-generation-amd-ryzen-5th-gen
  - Mainboard -> /categories/mainboard
    - Mainboard Intel -> /categories/mainboard-intel
    - Socket 1700 -> /danh-muc/mainboard-intel-socket-1700
    - Socket 1200 -> /danh-muc/mainboard-intel-socket-1200
    - Socket 1851 -> /danh-muc/mainboard-intel-socket-1851
    - Mainboard AMD -> /categories/mainboard-amd
    - Socket AM4 -> /danh-muc/mainboard-amd-socket-am4
    - Socket AM5 -> /danh-muc/mainboard-amd-socket-am5
  - RAM -> /categories/ram
    - RAM DDR4 -> /danh-muc/ram-ddr4
    - RAM DDR5 -> /danh-muc/ram-ddr5
    - RAM 8GB -> /danh-muc/ram-8gb
    - RAM 16GB -> /danh-muc/ram-16gb
    - RAM 32GB -> /danh-muc/ram-32gb
    - RAM 64GB -> /danh-muc/ram-64gb
- Card/VGA -> /categories/vga-card-do-hoa
  - VGA NVIDIA -> /categories/vga-nvidia
    - GTX -> /danh-muc/vga-nvidia-gtx
    - RTX 2000 Series -> /danh-muc/vga-nvidia-rtx-2000-series
    - RTX 3000 Series -> /danh-muc/vga-nvidia-rtx-3000-series
    - RTX 4000 Series -> /danh-muc/vga-nvidia-rtx-4000-series
    - RTX 5000 Series -> /danh-muc/vga-nvidia-rtx-5000-series
  - VGA AMD -> /categories/vga-amd
    - RX 9000 Series -> /danh-muc/vga-amd-rx-9000-series
    - RX 7000 Series -> /danh-muc/vga-amd-rx-7000-series
    - RX 6000 Series -> /danh-muc/vga-amd-rx-6000-series
    - RX 5000 Series -> /danh-muc/vga-amd-rx-5000-series
    - RX 500 Series -> /danh-muc/vga-amd-rx-500-series
- Lưu trữ HDD & SSD -> /categories/luu-tru
  - SSD -> /categories/ssd
    - SSD SATA -> /categories/ssd-sata
    - SSD NVMe -> /categories/ssd-nvme
    - SSD 256GB -> /danh-muc/ssd-256gb
    - SSD 512GB -> /danh-muc/ssd-512gb
    - SSD 1TB -> /danh-muc/ssd-1tb
    - SSD 2TB -> /danh-muc/ssd-2tb
  - HDD -> /categories/hdd
    - HDD 1TB -> /danh-muc/hdd-1tb
    - HDD 2TB -> /danh-muc/hdd-2tb
    - HDD 4TB -> /danh-muc/hdd-4tb
  - USB -> /categories/usb
- Màn hình -> /categories/monitor
  - Kích thước -> /categories/monitor
    - Màn hình < 22 inch -> /danh-muc/man-hinh-duoi-22-inch
    - Màn hình 22-23 inch -> /danh-muc/man-hinh-22-23-inch
    - Màn hình 23-24 inch -> /danh-muc/man-hinh-23-24-inch
    - Màn hình 24-25 inch -> /danh-muc/man-hinh-24-25-inch
    - Màn hình 25-26 inch -> /danh-muc/man-hinh-25-26-inch
    - Màn hình 26-27 inch -> /danh-muc/man-hinh-26-27-inch
    - Màn hình 27-32 inch -> /danh-muc/man-hinh-27-32-inch
    - Màn hình > 32 inch -> /danh-muc/man-hinh-tren-32-inch
  - Theo giá -> /categories/monitor
    - Màn hình < 2 triệu -> /danh-muc/man-hinh-duoi-2-trieu
    - Màn hình 2-3 triệu -> /danh-muc/man-hinh-2-3-trieu
    - Màn hình 3-4 triệu -> /danh-muc/man-hinh-3-4-trieu
    - Màn hình 4-5 triệu -> /danh-muc/man-hinh-4-5-trieu
    - Màn hình 5-10 triệu -> /danh-muc/man-hinh-5-10-trieu
    - Màn hình 10-15 triệu -> /danh-muc/man-hinh-10-15-trieu
    - Màn hình 15-20 triệu -> /danh-muc/man-hinh-15-20-trieu
    - Màn hình > 20 triệu -> /danh-muc/man-hinh-lon-hon-20-trieu
  - Tần số quét -> /categories/monitor
    - Màn hình < 100Hz -> /danh-muc/man-hinh-duoi-100hz
    - Màn hình 100Hz-144Hz -> /danh-muc/man-hinh-100hz-144hz
    - Màn hình 144Hz-165Hz -> /danh-muc/man-hinh-144hz-165hz
    - Màn hình 165Hz-240Hz -> /danh-muc/man-hinh-165hz-240hz
    - Màn hình > 240Hz -> /danh-muc/man-hinh-tren-240hz
  - Độ phân giải -> /categories/monitor
    - Màn hình Full HD -> /danh-muc/man-hinh-full-hd
    - Màn hình 2K -> /danh-muc/man-hinh-2k
    - Màn hình 4K UHD -> /danh-muc/man-hinh-4k
  - Nhu cầu sử dụng -> /categories/monitor
    - Màn hình Gaming -> /danh-muc/man-hinh-gaming
    - Màn hình Văn phòng -> /danh-muc/man-hinh-van-phong
    - Màn hình Đồ họa -> /danh-muc/man-hinh-do-hoa
    - Màn hình cong Ultrawide -> /danh-muc/man-hinh-cong-ultrawide
- Gaming Gear & Phụ kiện -> /categories/gaming-gear-va-phu-kien
  - Chuột -> /categories/mouse
    - Chuột Gaming -> /danh-muc/chuot-gaming
    - Chuột Văn phòng -> /danh-muc/chuot-van-phong
    - Chuột Wireless -> /danh-muc/chuot-wireless
    - Chuột Bluetooth -> /danh-muc/chuot-bluetooth
  - Bàn phím -> /categories/keyboard
    - Bàn phím cơ -> /danh-muc/ban-phim-co
    - Bàn phím bluetooth -> /danh-muc/ban-phim-bluetooth
    - Bàn phím wireless -> /danh-muc/ban-phim-wireless
    - Bàn phím Hotswap -> /danh-muc/ban-phim-hotswap
    - Bàn phím 75% -> /danh-muc/ban-phim-75-percent
    - Full size -> /danh-muc/ban-phim-full-size
    - Tenkeyless TKL -> /danh-muc/ban-phim-tenkeyless-tkl
  - Tai nghe -> /categories/headset
    - Tai nghe không dây -> /danh-muc/tai-nghe-khong-day
  - Ngoại vi -> /danh-muc/ngoai-vi
    - Loa -> /categories/speaker
    - Game Controller -> /categories/game-controller
    - Webcam -> /categories/webcam
    - Cáp đầu chuyển -> /categories/adapter-cable
    - Dây cáp -> /categories/cable
  - Phụ kiện -> /danh-muc/phu-kien
    - Bàn -> /categories/desk
    - Ghế -> /categories/chair
    - Giá đỡ màn hình -> /categories/arm-monitor-stand
    - Lót chuột -> /categories/mousepad
- Case/Nguồn/Tản nhiệt -> /categories/case-psu-cooling
  - Case -> /categories/pc-case
    - Case ATX -> /danh-muc/pc-case-atx
    - Case Micro ATX -> /danh-muc/pc-case-micro-atx
    - Case E-ATX -> /danh-muc/pc-case-e-atx
  - Nguồn -> /categories/psu
    - Nguồn < 500w -> /danh-muc/nguon-nho-hon-500w
    - Nguồn 500W-600W -> /danh-muc/nguon-500w-600w
    - Nguồn 650W-750W -> /danh-muc/nguon-650w-750w
    - Nguồn 800W-900W -> /danh-muc/nguon-800w-900w
    - Nguồn 950W-1000W -> /danh-muc/nguon-950w-1000w
  - Tản nhiệt -> /categories/cooling
    - Tản nhiệt khí -> /categories/air-cooling
    - Tản nhiệt nước AIO -> /categories/liquid-cooling
    - Quạt case -> /categories/case-fan


Quy ước khi bấm:

- Đích `/categories/...` mở danh sách đúng danh mục Saleor, kèm bộ lọc sidebar sinh từ thuộc tính của danh mục đó.
- Đích `/danh-muc/...` mở danh sách của `category_slug` trong map, và áp `filters` viết cứng. Bảng 126 dòng ở mục 5.
- Nhóm "Kích thước", "Theo giá", "Tần số quét", "Độ phân giải", "Nhu cầu sử dụng" dưới Màn hình đều trỏ `/categories/monitor`. Chỉ dòng cháu mới lọc thật.
- "Ngoại vi" và "Phụ kiện" trỏ `/danh-muc/ngoai-vi` và `/danh-muc/phu-kien`. Hai slug này không có trong map 126. Trang mở với tiêu đề bằng slug và không có filter viết sẵn.

### 4.2 Trang chủ `/`

Thứ tự từ trên xuống.

**Banner, 3 slide.** Ảnh không phải link. Nút trái, phải và thanh tiêu đề chỉ đổi slide.

1. Khai trương rộn ràng, ngập tràn quà tặng
2. Miễn phí giao hàng, lên tới 100k cho hóa đơn 10 triệu
3. Mua hàng online, nhận ngay ưu đãi

**Danh mục nổi bật.** 16 ô, mỗi ô một link `/categories/:slug`. Desktop là lưới. Mobile là hàng kéo ngang. Slug: `pc-ynstore`, `monitor`, `vga-card-do-hoa`, `mainboard`, `cpu`, `ram`, `ssd`, `hdd`, `psu`, `pc-case`, `cooling`, `keyboard`, `mouse`, `headset`, `speaker`, `case-fan`.

**Sáu khối sản phẩm.** Bấm tên tab chỉ đổi bộ thẻ, không mở danh mục. Mỗi tab vẽ tối đa 20 thẻ. Mũi tên trượt ngang. Không có nút xem tất cả. Muốn xem hết thì đi menu.

| Khối menu Saleor | Tab | Link dữ liệu | Thẻ SSR | Tổng |
|---|---|---|---|---|
| home-pc-featured-products | PC YNStore | `/categories/pc-ynstore` | 20 | 167 |
| home-pc-featured-products | PC Gaming | `/categories/pc-ynstore` cùng tab bên | 20 | 167 |
| home-pc-components-1 | VGA AMD | `/categories/vga-amd` | 20 | 60 |
| | VGA NVIDIA | `/categories/vga-nvidia` | 20 | 415 |
| | CPU Intel | `/categories/cpu-intel` | 20 | 120 |
| | Mainboard Intel | `/categories/mainboard-intel` | 20 | 347 |
| | CPU AMD | `/categories/cpu-amd` | 20 | 102 |
| | Mainboard AMD | `/categories/mainboard-amd` | 20 | 69 |
| home-pc-components-2 | RAM | `/categories/ram` | 20 | 384 |
| | SSD | `/categories/ssd` | 20 | 203 |
| | HDD | `/categories/hdd` | 20 | 22 |
| home-pc-components-3 | PC Case | `/categories/pc-case` | 20 | 404 |
| | Tản nhiệt CPU | `/categories/cooling` | 20 | 628 |
| | Nguồn | `/categories/psu` | 20 | 297 |
| | Quạt Case | `/categories/case-fan` | 20 | 230 |
| home-display-components | Màn hình Gaming | `/categories/monitor` cả kho, không lọc gaming | 20 | 519 |
| | Gía đỡ màn hình | `/categories/arm-monitor-stand` | 7 | 7 |
| home-gear-components | Chuột | `/categories/mouse` | 20 | 42 |
| | Bàn phím | `/categories/keyboard` | 20 | 36 |
| | Tai nghe | `/categories/headset` | 20 | 36 |
| | Loa | `/categories/speaker` | 20 | 23 |

**Thẻ sản phẩm, mọi khối và mọi danh sách.** Bấm ảnh, tên hoặc giá sang `/products/:slug`. Có giá thì nút tròn khi rê gọi thêm giỏ và ở lại trang. Ảnh bay tới icon giỏ. Hết hàng thì toast "đã hết hàng" khi API trả `Only 0 remaining in stock`. Giá 0 thì chữ Liên hệ, không nút giỏ.

**Bốn ảnh dịch vụ, không link:** Bảo hành 1 giờ (`s1`), PC bảo hành vàng (`s2`), Miễn phí lắp đặt (`s3`), Miễn phí giao hàng (`s4`).

### 4.3 Danh sách `/categories/:slug` và `/danh-muc/:slug` và `/products`

Cùng một màn danh sách.

| Vùng | Việc |
|---|---|
| Tiêu đề | Danh mục thì lấy tên category. `/danh-muc` thì lấy `title` trong map. `/products?search=` thì theo từ khóa |
| Sidebar thuộc tính | Gọi `/api/attributes/category-collection` và `/api/attributes/general-attributes`. Tick giá trị thì refetch |
| Khoảng giá | Slider 0đ đến 200.000.000đ, ô Từ / Đến. Chip nhanh có "Dưới 10tr" và "Trên 30tr" |
| Sắp xếp | Mặc định, Tên A→Z, Tên Z→A, Giá thấp→cao, Giá cao→thấp |
| Lưới thẻ | Như mục 4.2 |
| Tải thêm | Nút hoặc scroll tiếp. Lỗi: "Không thể tải sản phẩm" và "Không thể tải thêm sản phẩm" |
| Rỗng | Không có thẻ |

`/danh-muc` truyền `propsFilters` đè lên query. Giá trong map là VND, viết số khoa học: `1e7` = 10.000.000, `12e6` = 12.000.000.

### 4.4 Sản phẩm `/products/:slug`

| Vùng | Việc |
|---|---|
| Gallery | Ảnh chính, thumbnail, modal phóng to `ProductImageGalleryModal` |
| Biến thể | Nút "Mua ngay" bị khóa khi không có `variants[0].id`. Lỗi "Không tìm thấy biến thể sản phẩm" |
| Thêm giỏ | Component `AddToCart`, cần `variantId` và số lượng. Hết hàng thì toast, không cộng giỏ |
| Mua ngay | Sang `/cart` sau khi thêm dòng |
| Giá 0 | Liên hệ, không thêm giỏ |
| Mô tả | Render block Editor.js từ Saleor |
| Không thấy | Đánh giá, so sánh, trả góp, mã SKU thành một dòng riêng trong chunk trang này. Mã nếu có thì nằm trong dữ liệu biến thể, chưa thành UI |

### 4.5 Giỏ và đặt hàng `/cart`

Layout: cột trái khoảng 70% là dòng hàng, cột phải là form. Có trạng thái loading và trạng thái giỏ trống ("Giỏ hàng của bạn đang trống").

Mỗi dòng: ảnh, tên sang PDP, số lượng, xóa. Có dòng "Giảm giá:" khi checkout Saleor trả discount. Không thấy ô nhập mã giảm trên form.

State form khởi tạo trong code:

```text
email: ""
firstName: ""
lastName: "Khách lẻ"
phone: ""
streetAddress1: ""
city: "addr1"
country: "VN"
notes: ""
```

`city` bị gán cứng `"addr1"`. `lastName` mặc định `"Khách lẻ"`. Hai giá trị này không được copy.

Luật submit đang có:

- Bắt buộc có địa chỉ giao và `phone`.
- `email` để trống được. Có nhập thì phải khớp regex email.
- Khách đã đăng nhập có thể chọn địa chỉ đã lưu hoặc nhập mới.
- Gọi lần lượt các API checkout: tạo hoặc lấy checkout, cập nhật email, địa chỉ giao, địa chỉ hóa đơn, phương thức giao, rồi complete.
- reCAPTCHA bọc form đặt và form tài khoản.
- Thành công: toast "Đặt hàng thành công", nút "Xem đơn hàng".
- Thất bại: "Đặt hàng thất bại" hoặc "Đã xảy ra lỗi khi đặt hàng".

Sau đặt hàng, site chuyển sang `/order-status/:slug` kèm id đơn. Trang đó có các nhãn: Chờ xác nhận, Đang xử lý, Đã hoàn thành, Đã hủy. Lỗi đọc đơn: "Lỗi khi đọc thông tin đơn hàng".

API giỏ, tất cả là route Nitro:

| Method dùng trong UI | Path |
|---|---|
| Tạo | `POST /api/cart/checkout-create` |
| Đọc | `GET /api/cart/checkout` |
| Thêm 1 dòng | `POST /api/cart/checkout-lines-add` |
| Thêm nhiều, dùng từ PC builder | `POST /api/cart/checkout-lines-add-multi` |
| Sửa số lượng | `POST /api/cart/checkout-lines-update` |
| Xóa dòng | `POST /api/cart/checkout-lines-delete` |
| Email | `POST /api/cart/checkout-email-update` |
| Địa chỉ giao | `POST /api/cart/checkout-shipping-address-update` |
| Địa chỉ hóa đơn | `POST /api/cart/checkout-billing-address-update` |
| Danh sách ship | `POST /api/cart/checkout-available-shipping-methods` |
| Chọn ship | `POST /api/cart/checkout-shipping-methods-update` |
| Chốt | `POST /api/cart/checkout-complete` |
| Đơn theo checkout | `GET /api/cart/order-checkout` |
| Đơn | `GET /api/cart/order` |

### 4.6 Dựng PC `/pc-builder`

Tiêu đề "Xây dựng cấu hình PC". Phụ đề "Lựa chọn các linh kiện tương thích và tạo cấu hình PC phù hợp với nhu cầu của bạn".

**Ngân sách.** Slider `min 5.000.000`, `max 100.000.000`, `step 1.000.000`. Vượt ngân sách thì cảnh báo kèm số tiền vượt. Nằm trong ngân sách và không lệch socket/RAM thì câu "Cấu hình tương thích và nằm trong ngân sách."

**13 vị trí**, đúng thứ tự trong code:

| type | Tên trên UI | Danh mục được hỏi |
|---|---|---|
| `cpu` | CPU | `cpu-amd`, `cpu-intel` |
| `mainboard` | Mainboard | `mainboard-amd`, `mainboard-intel` |
| `ram` | RAM | `ram` |
| `vga-card-do-hoa` | Card màn hình | `vga-amd`, `vga-nvidia` |
| `ssd` | Ổ cứng SSD | `ssd-sata`, `ssd-nvme` |
| `hdd` | Ổ cứng HDD | `hdd` |
| `psu` | Nguồn | `psu` |
| `pc-case` | Case | `pc-case` |
| `case-fan` | Quạt Case | `case-fan` |
| `cooling` | Tản nhiệt | `air-cooling`, `liquid-cooling` |
| `monitor` | Màn hình | `monitor` |
| `keyboard` | Bàn Phím | `keyboard` |
| `mouse` | Chuột | `mouse` |

Không có tai nghe trong 13 vị trí.

**Chọn món.** Mở panel, lọc theo thuộc tính của vị trí đó, sắp xếp tên A-Z, Z-A, giá tăng, giá giảm. Bỏ lọc được. Chọn một sản phẩm thì gán vào `selected`.

Bộ lọc theo vị trí đang khai trong code (slug thuộc tính Saleor):

- CPU: socket AMD, brand, socket Intel, thế hệ AMD, model AMD, thế hệ Intel, model Intel
- Main: chipset, hai socket, hãng, form factor, Wi-Fi, số khe RAM, bus RAM hỗ trợ, loại RAM hỗ trợ
- RAM: dung lượng, hãng, ECC, loại, bus
- VGA: số quạt, hãng board, brand, kiến trúc AMD/NVIDIA, model, CUDA cores
- SSD: dung lượng, cache, loại NAND, hãng, kích thước
- Case: kích thước, loại, form factor, main hỗ trợ
- Tản: màu, kích thước, hãng, số quạt, RGB, TDP, loại tản, RPM, socket hỗ trợ

**Luật tương thích đang chạy**, chỉ ba câu cộng ngân sách:

- Hãng CPU không khớp hãng main
- Socket CPU không khớp socket main
- Loại RAM không nằm trong loại main hỗ trợ

Chưa kiểm chiều dài VGA, form case, công suất nguồn, TDP tản, số khe RAM. Những luật đó là phần làm thêm ở mục 12, không phải đang có.

**Xuất.**

| Nút | Việc |
|---|---|
| In/Xuất PDF | Render bảng báo giá bằng html2canvas-pro 1.5.12 rồi in hoặc PDF. Header "CỬA HÀNG YNSTORE", "BẢNG BÁO GIÁ CẤU HÌNH", cột tên, đơn giá, thành tiền, tổng. Dòng ký "Nhân viên bán hàng" và "Khách hàng" |
| Tải Ảnh | Cùng bản render, tải PNG |
| Excel | `POST /api/export-excel`. Lỗi có toast "Lỗi khi gọi API xuất Excel" |
| Thêm giỏ | Gọi `checkout-lines-add-multi`. Bỏ món thiếu id và báo "Một số sản phẩm bị bỏ qua do thiếu ID". Không chọn món nào thì "Vui lòng chọn ít nhất một linh kiện" |

### 4.7 Trang CMS `/pages/:slug`

Một layout đọc page Saleor theo slug, render Editor.js. Sai slug: "Không tìm thấy trang". Tám slug chân trang nằm ở mục 3.5.

### 4.8 Tài khoản

Menu trái trong layout account (`BhFfcmlj.js`):

| Nhãn | Đích |
|---|---|
| Tổng quan | `/accounts` |
| Thông tin cá nhân | `/accounts/profile` |
| Giỏ hàng | `/cart` |
| Địa chỉ | `/accounts/addresses` |
| Đơn hàng | `/accounts/orders` |
| Đổi mật khẩu | `/accounts/change-password` |

Có avatar nếu `user.avatar.url`. Không có thì vòng tròn chữ.

**Đăng nhập.** Email, mật khẩu, ghi nhớ, quên mật khẩu, link đăng ký. Thành công chào `firstName` hoặc email rồi `location.href` về trang trước hoặc tài khoản. API `POST /api/accounts/login`.

**Đăng ký.** Tên (`firstName`), họ (`lastName`), email, mật khẩu tối thiểu 8 ký tự, checkbox điều khoản. reCAPTCHA. `POST /api/accounts/register` với `redirectUrl` = origin + `/accounts/verify`. Lỗi đã thấy: email dùng rồi, email sai, chưa tick điều khoản. Thành công: bảo kiểm tra email.

**Xác minh.** `/accounts/verify` đọc `query.email` và `query.token`. Thiếu thì báo không thấy token hoặc email. `POST /api/accounts/verify`.

**Quên mật khẩu.** Email, reCAPTCHA action `resetpass_form`, `POST /api/accounts/request-password-reset`.

**Đặt lại.** `query.token`, mật khẩu và xác nhận, tối thiểu 8, phải khớp. `POST /api/accounts/reset-password`.

**Đổi mật khẩu.** current, new, confirm. New tối thiểu 8 và khớp confirm. Sai mật khẩu hiện tại có câu riêng. `POST /api/accounts/change-password`.

**Hồ sơ.** `firstName`, `lastName`, `email`, `languageCode` mặc định `VI`. Email không nằm trong điều kiện "có thay đổi" (chỉ so tên và language). Nút Cập nhật và Hủy. `POST /api/accounts/update`. Đọc user: `GET /api/accounts/me`.

**Địa chỉ.** Form state: `id`, `firstName`, `streetAddress1`, `phone`, `isDefaultAllAddress`. Thêm, sửa, xóa, đặt mặc định. API:

- `POST /api/accounts/account-addresses-create`
- `POST /api/accounts/account-addresses-update`
- `POST /api/accounts/account-addresses-delete`
- `POST /api/accounts/account-addresses-set-default`

Rỗng: "Chưa có địa chỉ nào". Xóa có hộp xác nhận.

**Đơn hàng.** Tab: Tất cả, Đang xử lý, Đã giao hàng, Đã hủy. Nhãn trạng thái đơn Saleor còn map thêm: Chờ xử lý, Bản nháp, Chưa xác nhận, Hoàn tiền một phần, Đã hoàn tiền, Đã trả lại. Thanh toán: Chưa thanh toán, Thanh toán một phần, Đã thanh toán, Từ chối. Mỗi đơn có số, địa chỉ giao, dòng hàng, giảm giá. Nút "Đặt lại" hiện "Tính năng đặt lại đơn hàng đang được phát triển". API `GET /api/accounts/orders`.

**Tổng quan `/accounts`.** Khối thông tin cá nhân, địa chỉ mặc định, vài đơn gần. Cùng các nhãn trạng thái ở trên.

**Yêu thích.** Xem mục 2. Không có API wishlist trong 37 route đã lục.

### 4.9 Route dev, bỏ

| Route | Ghi chú |
|---|---|
| `/test` | Trang thử |
| `/components` | Catalog component |
| `/cart%20copy` | Bản copy giỏ |
| `/products/1` | Trang sản phẩm cứng id 1 |

---

## 5. 126 đường `/danh-muc`

Mỗi dòng là một URL đang được menu hoặc có thể gõ tay. Cột cuối là object `filters` gửi vào danh sách. Bản mới không viết lại object này trong component. Để một file dữ liệu, dùng cho redirect 301, rồi thay bằng thuộc tính thật.

| Đường `/danh-muc/` | Tiêu đề đang hiện | Danh mục Saleor bị hỏi | Bộ lọc gửi đi |
|---|---|---|---|
| `cpu-intel-core-i3` | Intel Core i3 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core i3"}}}]}` |
| `cpu-intel-core-i5` | Intel Core i3 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core i5"}}}]}` |
| `cpu-intel-core-i7` | Intel Core i7 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core i7"}}}]}` |
| `cpu-intel-core-i9` | Intel Core i9 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core i9"}}}]}` |
| `cpu-intel-core-ultra-5` | Intel Core Ultra 5 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core Ultra 5"}}}]}` |
| `cpu-intel-core-ultra-7` | Intel Core Ultra 7 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core Ultra 7"}}}]}` |
| `cpu-intel-core-ultra-9` | Intel Core Ultra 9 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-model",value:{name:{eq:"Intel Core Ultra 9"}}}]}` |
| `cpu-intel-socket-1700` | Socket 1700 | `cpu-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1700"}}}]}` |
| `cpu-intel-socket-1200` | Socket 1200 | `cpu-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1200"}}}]}` |
| `cpu-intel-socket-1851` | Socket 1851 | `cpu-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1851"}}}]}` |
| `cpu-intel-12th-gen` | Thế hệ 12 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-generation",value:{name:{eq:"12th Gen"}}}]}` |
| `cpu-intel-13th-gen` | Thế hệ 13 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-generation",value:{name:{eq:"13th Gen"}}}]}` |
| `cpu-intel-14th-gen` | Thế hệ 14 | `cpu-intel` | `{attributes:[{slug:"cpu-intel-generation",value:{name:{eq:"14th Gen"}}}]}` |
| `cpu-amd-ryzen-3` | AMD Ryzen 3 | `cpu-amd` | `{attributes:[{slug:"cpu-amd-model",value:{name:{eq:"AMD Ryzen 3"}}}]}` |
| `cpu-amd-ryzen-5` | AMD Ryzen 5 | `cpu-amd` | `{attributes:[{slug:"cpu-amd-model",value:{name:{eq:"AMD Ryzen 5"}}}]}` |
| `cpu-amd-ryzen-7` | AMD Ryzen 7 | `cpu-amd` | `{attributes:[{slug:"cpu-amd-model",value:{name:{eq:"AMD Ryzen 7"}}}]}` |
| `cpu-amd-ryzen-9` | AMD Ryzen 9 | `cpu-amd` | `{attributes:[{slug:"cpu-amd-model",value:{name:{eq:"AMD Ryzen 9"}}}]}` |
| `cpu-amd-socket-am4` | Socket AM4 | `cpu-amd` | `{attributes:[{slug:"attr-shared-cpu-amd-socket",value:{name:{eq:"AM4"}}}]}` |
| `cpu-amd-socket-am5` | Socket AM5 | `cpu-amd` | `{attributes:[{slug:"attr-shared-cpu-amd-socket",value:{name:{eq:"AM5"}}}]}` |
| `cpu-amd-generation-amd-ryzen-4th-gen` | 4th Gen (Zen 3) | `cpu-amd` | `{attributes:[{slug:"cpu-amd-generation",value:{name:{eq:"AMD Ryzen 4th Gen (Zen 3)"}}}]}` |
| `cpu-amd-generation-amd-ryzen-5th-gen` | 5th Gen (Zen 4) | `cpu-amd` | `{attributes:[{slug:"cpu-amd-generation",value:{name:{eq:"AMD Ryzen 5th Gen (Zen 4)"}}}]}` |
| `ram-ddr4` | RAM DDR4 | `ram` | `{attributes:[{slug:"attr-shared-ram-type",value:{name:{eq:"DDR4"}}}]}` |
| `ram-ddr5` | RAM DDR5 | `ram` | `{attributes:[{slug:"attr-shared-ram-type",value:{name:{eq:"DDR5"}}}]}` |
| `ram-8gb` | RAM 8GB | `ram` | `{attributes:[{slug:"attr-shared-common-memory-capacity",value:{numernic:{eq:8}}}]}` |
| `ram-16gb` | RAM 16GB | `ram` | `{attributes:[{slug:"attr-shared-common-memory-capacity",value:{numeric:{eq:16}}}]}` |
| `ram-32gb` | RAM 32GB | `ram` | `{attributes:[{slug:"attr-shared-common-memory-capacity",value:{numeric:{eq:32}}}]}` |
| `ram-64gb` | RAM 64GB | `ram` | `{attributes:[{slug:"attr-shared-common-memory-capacity",value:{numeric:{eq:64}}}]}` |
| `mainboard-intel-socket-1700` | Socket 1700 | `mainboard-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1700"}}}]}` |
| `mainboard-intel-socket-1200` | Socket 1200 | `mainboard-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1200"}}}]}` |
| `mainboard-intel-socket-1851` | Socket 1851 | `mainboard-intel` | `{attributes:[{slug:"attr-shared-cpu-intel-socket",value:{name:{eq:"LGA1851"}}}]}` |
| `mainboard-amd-socket-am4` | AMD Ryzen 3 | `mainboard-amd` | `{attributes:[{slug:"attr-shared-cpu-amd-socket",value:{name:{eq:"AM4"}}}]}` |
| `mainboard-amd-socket-am5` | Socket AM5 | `mainboard-amd` | `{attributes:[{slug:"attr-shared-cpu-amd-socket",value:{name:{eq:"AM5"}}}]}` |
| `ssd-256gb` | SSD 256GB | `ssd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[256,250]}}}]}` |
| `ssd-512gb` | SSD 512GB | `ssd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[512,500]}}}]}` |
| `ssd-1tb` | SSD 1024GB | `ssd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[1024,1e3]}}}]}` |
| `ssd-2tb` | SSD 2048GB | `ssd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[2048,2e3]}}}]}` |
| `hdd-1tb` | HDD 1024GB | `hdd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[1024,1e3]}}}]}` |
| `hdd-2tb` | HDD 2048GB | `hdd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[2048,2e3]}}}]}` |
| `hdd-4tb` | HDD 4TB | `hdd` | `{attributes:[{slug:"attr-shared-common-storage-capacity",value:{numeric:{oneOf:[4096,4e3]}}}]}` |
| `vga-nvidia-gtx` | GTX | `vga-nvidia` | `{attributes:[{slug:"vga-nvidia-line-up",value:{name:{eq:"GTX"}}}]}` |
| `vga-nvidia-rtx-2000-series` | RTX 2000 Series | `vga-nvidia` | `{attributes:[{slug:"vga-nvidia-architecture",value:{name:{eq:"2000 series"}}}]}` |
| `vga-nvidia-rtx-3000-series` | RTX 3000 Series | `vga-nvidia` | `{attributes:[{slug:"vga-nvidia-architecture",value:{name:{eq:"3000 series"}}}]}` |
| `vga-nvidia-rtx-4000-series` | RTX 4000 Series | `vga-nvidia` | `{attributes:[{slug:"vga-nvidia-architecture",value:{name:{eq:"4000 series"}}}]}` |
| `vga-nvidia-rtx-5000-series` | RTX 5000 Series | `vga-nvidia` | `{attributes:[{slug:"vga-nvidia-architecture",value:{name:{eq:"5000 series"}}}]}` |
| `vga-amd-rx-500-series` | RX 500 Series | `vga-amd` | `{attributes:[{slug:"vga-amd-line-up",value:{name:{eq:"RX 500 series"}}}]}` |
| `vga-amd-rx-5000-series` | RX 5000 Series | `vga-amd` | `{attributes:[{slug:"vga-amd-architecture",value:{name:{eq:"5000 series"}}}]}` |
| `vga-amd-rx-6000-series` | RX 6000 Series | `vga-amd` | `{attributes:[{slug:"vga-amd-architecture",value:{name:{eq:"6000 series"}}}]}` |
| `vga-amd-rx-7000-series` | RX 7000 Series | `vga-amd` | `{attributes:[{slug:"vga-amd-architecture",value:{name:{eq:"7000 series"}}}]}` |
| `vga-amd-rx-9000-series` | RX 9000 Series | `vga-amd` | `{attributes:[{slug:"vga-amd-architecture",value:{name:{eq:"9000 series"}}}]}` |
| `nguon-nho-hon-500w` | Nguồn < 500W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{lte:500}}}}]}` |
| `nguon-500w-600w` | Nguồn 500W-600W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{gte:500,lte:600}}}}]}` |
| `nguon-650w-750w` | Nguồn 650W-750W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{gte:650,lte:750}}}}]}` |
| `nguon-800w-900w` | Nguồn 800W-900W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{gte:800,lte:900}}}}]}` |
| `nguon-950w-1000w` | Nguồn 950W-1000W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{gte:950,lte:1e3}}}}]}` |
| `nguon-lon-hon-1000w` | Nguồn >1000W | `psu` | `{attributes:[{slug:"attr-shared-psu-wattage",value:{numeric:{range:{gte:1e3}}}}]}` |
| `pc-case-nano-itx` | Case Nano ITX | `pc-case` | `{attributes:[{slug:"attr-shared-mainboard-form-factor",value:{slug:{eq:"nano-itx"}}}]}` |
| `pc-case-atx` | Case ATX | `pc-case` | `{attributes:[{slug:"attr-shared-mainboard-form-factor",value:{slug:{eq:"atx"}}}]}` |
| `pc-case-micro-atx` | Case Micro ATX | `pc-case` | `{attributes:[{slug:"attr-shared-mainboard-form-factor",value:{slug:{eq:"micro-atx"}}}]}` |
| `pc-case-e-atx` | Case E-ATX | `pc-case` | `{attributes:[{slug:"attr-shared-mainboard-form-factor",value:{slug:{eq:"e-atx"}}}]}` |
| `pc-ynstore-duoi-10-trieu` | PC YNStore < 10 triệu | `pc-ynstore` | `{price:{lte:1e7}}` |
| `pc-ynstore-10-12-trieu` | PC YNStore 10-12 triệu | `pc-ynstore` | `{price:{gte:1e7,lte:12e6}}` |
| `pc-ynstore-12-15-trieu` | PC YNStore 12-15 triệu | `pc-ynstore` | `{price:{gte:12e6,lte:15e6}}` |
| `pc-ynstore-15-20-trieu` | PC YNStore 15-20 triệu | `pc-ynstore` | `{price:{gte:15e6,lte:2e7}}` |
| `pc-ynstore-20-30-trieu` | PC YNStore 20-30 triệu | `pc-ynstore` | `{price:{gte:2e7,lte:3e7}}` |
| `pc-ynstore-30-40-trieu` | PC YNStore 30-40 triệu | `pc-ynstore` | `{price:{gte:3e7,lte:4e7}}` |
| `pc-ynstore-40-50-trieu` | PC YNStore 40-50 triệu | `pc-ynstore` | `{price:{gte:4e7,lte:5e7}}` |
| `pc-ynstore-lon-hon-50-trieu` | PC YNStore > 50 triệu | `pc-ynstore` | `{price:{gte:5e7}}` |
| `pc-gaming` | PC Gaming | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}]}` |
| `pc-gaming-10-15-trieu` | PC Gaming 10-15 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:1e7,lte:15e6}}` |
| `pc-gaming-15-20-trieu` | PC Gaming 15-20 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:15e6,lte:2e7}}` |
| `pc-gaming-20-30-trieu` | PC Gaming 20-30 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:2e7,lte:3e7}}` |
| `pc-gaming-30-40-trieu` | PC Gaming 30-40 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:3e7,lte:4e7}}` |
| `pc-gaming-40-50-trieu` | PC Gaming 40-50 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:4e7,lte:5e7}}` |
| `pc-gaming-lon-hon-50-trieu` | PC Gaming > 50 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Gaming"}}}],price:{gte:5e7}}` |
| `pc-van-phong` | PC Văn phòng | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Văn phòng"}}}]}` |
| `pc-van-phong-duoi-10-trieu` | PC Văn phòng < 10 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Văn phòng"}}}],price:{lte:1e7}}` |
| `pc-van-phong-10-15-trieu` | PC Văn phòng 10-15 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Văn phòng"}}}],price:{gte:1e7,lte:15e6}}` |
| `pc-van-phong-15-20-trieu` | PC Văn phòng 15-20 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Văn phòng"}}}],price:{gte:15e6,lte:2e7}}` |
| `pc-van-phong-lon-hon-20-trieu` | PC Văn phòng > 20 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Văn phòng"}}}],price:{gte:2e7}}` |
| `pc-do-hoa` | PC Đồ họa | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}]}` |
| `pc-do-hoa-10-15-trieu` | PC Đồ họa 10-15 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:1e7,lte:15e6}}` |
| `pc-do-hoa-15-20-trieu` | PC Đồ họa 15-20 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:15e6,lte:2e7}}` |
| `pc-do-hoa-20-30-trieu` | PC Đồ họa 20-30 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:2e7,lte:3e7}}` |
| `pc-do-hoa-30-40-trieu` | PC Đồ họa 30-40 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:3e7,lte:4e7}}` |
| `pc-do-hoa-40-50-trieu` | PC Đồ họa 40-50 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:4e7,lte:5e7}}` |
| `pc-do-hoa-lon-hon-50-trieu` | PC Đồ họa > 50 triệu | `pc-ynstore` | `{attributes:[{slug:"attr-pcyn-use-case",value:{name:{eq:"PC Đồ họa"}}}],price:{gte:5e7}}` |
| `man-hinh-duoi-2-trieu` | Màn hình < 2 triệu | `monitor` | `{price:{lte:2e6}}` |
| `man-hinh-2-3-trieu` | Màn hình 2-3 triệu | `monitor` | `{price:{gte:2e6,lte:3e6}}` |
| `man-hinh-3-4-trieu` | Màn hình 3-4 triệu | `monitor` | `{price:{gte:3e6,lte:4e6}}` |
| `man-hinh-4-5-trieu` | Màn hình 4-5 triệu | `monitor` | `{price:{gte:4e6,lte:5e6}}` |
| `man-hinh-5-10-trieu` | Màn hình 5-10 triệu | `monitor` | `{price:{gte:5e6,lte:1e7}}` |
| `man-hinh-10-15-trieu` | Màn hình 10-15 triệu | `monitor` | `{price:{gte:1e7,lte:15e6}}` |
| `man-hinh-15-20-trieu` | Màn hình 15-20 triệu | `monitor` | `{price:{gte:15e6,lte:2e7}}` |
| `man-hinh-lon-hon-20-trieu` | Màn hình > 20 triệu | `monitor` | `{price:{gte:2e7}}` |
| `man-hinh-full-hd` | Màn hình Full HD | `monitor` | `{attributes:[{slug:"attr-shared-monitor-resolution",value:{name:{eq:"Full HD (1920 x 1080)"}}}]}` |
| `man-hinh-2k` | Màn hình 2K | `monitor` | `{attributes:[{slug:"attr-shared-monitor-resolution",value:{name:{eq:"2K (2560 x 1440)"}}}]}` |
| `man-hinh-4k` | Màn hình 4K UHD | `monitor` | `{attributes:[{slug:"attr-shared-monitor-resolution",value:{name:{eq:"4K UHD (3840 x 2160)"}}}]}` |
| `man-hinh-duoi-100hz` | Màn hình < 100Hz | `monitor` | `{attributes:[{slug:"attr-shared-monitor-refresh-rate",value:{numeric:{lte:100}}}]}` |
| `man-hinh-100-144hz` | Màn hình 100-144Hz | `monitor` | `{attributes:[{slug:"attr-shared-monitor-refresh-rate",value:{numeric:{range:{gte:100,lte:144}}}}]}` |
| `man-hinh-144hz-165hz` | Màn hình 144Hz-165Hz | `monitor` | `{attributes:[{slug:"attr-shared-monitor-refresh-rate",value:{numeric:{range:{gte:144,lte:165}}}}]}` |
| `man-hinh-165hz-240hz` | Màn hình 165Hz-240Hz | `monitor` | `{attributes:[{slug:"attr-shared-monitor-refresh-rate",value:{numeric:{range:{gte:165,lte:240}}}}]}` |
| `man-hinh-tren-240hz` | Màn hình > 240Hz | `monitor` | `{attributes:[{slug:"attr-shared-monitor-refresh-rate",value:{numeric:{range:{gte:240}}}}]}` |
| `man-hinh-duoi-22-inch` | Màn hình < 22 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{lte:22}}}}]}` |
| `man-hinh-22-23-inch` | Màn hình 22-23 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:22,lte:23}}}}]}` |
| `man-hinh-23-24-inch` | Màn hình 23-24 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:24,lte:24}}}}]}` |
| `man-hinh-24-25-inch` | Màn hình 24-25 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:24,lte:25}}}}]}` |
| `man-hinh-25-26-inch` | Màn hình 25-26 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:25,lte:26}}}}]}` |
| `man-hinh-26-27-inch` | Màn hình 26-27 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:26,lte:27}}}}]}` |
| `man-hinh-27-32-inch` | Màn hình 27-32 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:27,lte:32}}}}]}` |
| `man-hinh-tren-32-inch` | Màn hình > 32 inch | `monitor` | `{attributes:[{slug:"attr-shared-monitor-size",value:{numeric:{range:{gte:32}}}}]}` |
| `man-hinh-gaming` | Màn hình Gaming | `monitor` | `{attributes:[{slug:"attr-shared-common-use-case",value:{name:{eq:"Desktop (PC)"}}}]}` |
| `man-hinh-van-phong` | Màn hình Văn phòng | `monitor` | `{attributes:[{slug:"attr-shared-common-use-case",value:{name:{eq:"Desktop (PC)"}}}]}` |
| `man-hinh-do-hoa` | Màn hình Đồ họa | `monitor` | `{attributes:[{slug:"attr-shared-common-use-case",value:{name:{eq:"Desktop (PC)"}}}]}` |
| `man-hinh-cong-ultrawide` | Màn hình cong Ultrawide | `monitor` | `{attributes:[{slug:"attr-shared-monitor-curvature",value:{numeric:{range:{gte:1}}}}]}` |
| `chuot-gaming` | Chuột Gaming | `mouse` | `{attributes:[{slug:"attr-shared-mouse-type",value:{name:{eq:"Chuột Gaming"}}}]}` |
| `chuot-van-phong` | Chuột Văn phòng | `mouse` | `{attributes:[{slug:"attr-shared-mouse-type",value:{name:{eq:"Chuột văn phòng"}}}]}` |
| `chuot-wireless` | Chuột Wireless | `mouse` | `{attributes:[{slug:"attr-shared-common-peripherals-connectivity",value:{name:{eq:"Wireless"}}}]}` |
| `chuot-bluetooth` | Chuột Bluetooth | `mouse` | `{attributes:[{slug:"attr-shared-common-peripherals-connectivity",value:{name:{eq:"Bluetooth"}}}]}` |
| `ban-phim-co` | Bàn phím cơ | `keyboard` | `{attributes:[{slug:"attr-shared-keyboard-type",value:{name:{eq:"Bàn phím cơ"}}}]}` |
| `ban-phim-bluetooth` | Bàn phím bluetooth | `keyboard` | `{attributes:[{slug:"attr-shared-common-peripherals-connectivity",value:{name:{eq:"Bluetooth"}}}]}` |
| `ban-phim-wireless` | Bàn phím wireless | `keyboard` | `{attributes:[{slug:"attr-shared-common-peripherals-connectivity",value:{name:{eq:"Wireless"}}}]}` |
| `ban-phim-hotswap` | Bàn phím Hotswap | `keyboard` | `{attributes:[{slug:"attr-shared-keyboard-hotswap",value:{name:{eq:"Có"}}}]}` |
| `ban-phim-75-percent` | Bàn phím 75% | `keyboard` | `{attributes:[{slug:"attr-shared-keyboard-form-factor",value:{name:{eq:"75%"}}}]}` |
| `ban-phim-full-size` | Bàn phím Full size | `keyboard` | `{attributes:[{slug:"attr-shared-keyboard-form-factor",value:{name:{eq:"Full size (100%)"}}}]}` |
| `ban-phim-tenkeyless-tkl` | Bàn phím Tenkeyless TKL | `keyboard` | `{attributes:[{slug:"attr-shared-keyboard-form-factor",value:{name:{eq:"TKL (Tenkeyless)"}}}]}` |
| `tai-nghe-khong-day` | Tai nghe không dây | `headset` | `{attributes:[{slug:"attr-shared-common-peripherals-connectivity",value:{name:{oneOf:["Wireless","Bluetooth"]}}}]}` |


Đọc giá: `1e7` = 10 triệu, `15e6` = 15 triệu, `2e7` = 20 triệu, `1e3` trong watt = 1000.

---

## 6. API BFF đã thấy trong bundle

Ngoài giỏ và tài khoản ở mục 4:

| Path | Việc |
|---|---|
| `/api/products/search` | Gợi ý header |
| `/api/attributes/category-collection` | Facet của danh mục |
| `/api/attributes/general-attributes` | Facet dùng chung |
| `/api/product-type/product-type` | Loại sản phẩm |
| `/api/product-type/product-type-with-att` | Loại kèm thuộc tính, PC builder dùng khi mở panel |
| `/api/export-excel` | File Excel cấu hình |
| `/api/captcha/verify-recaptcha` | Xác minh captcha |
| `/api/_nuxt_icon` | Icon Nuxt, không mang sang |

---

## 7. Lỗi đang có, không mang sang

| Chỗ | Sự thật trong code | Làm đúng |
|---|---|---|
| `/danh-muc/cpu-intel-core-i5` | `title` là "Intel Core i3", filter vẫn là `Intel Core i5` | Tiêu đề Intel Core i5 |
| `/danh-muc/mainboard-amd-socket-am4` | `title` là "AMD Ryzen 3", filter là socket AM4 | Tiêu đề Socket AM4 |
| `/danh-muc/ram-8gb` | Khóa `numernic` thay vì `numeric` | `numeric` eq 8 |
| `/danh-muc/man-hinh-23-24-inch` | `gte: 24, lte: 24` | 23 đến 24 |
| Gaming, văn phòng, đồ họa của màn hình | Cả ba lọc `use-case = Desktop (PC)` | Ba giá trị khác nhau |
| Màn cong ultrawide | `curvature >= 1` | Cờ cong hoặc ultrawide |
| Tab PC Gaming trang chủ | Cùng category `pc-ynstore` với tab PC YNStore | Hai tập sản phẩm khác nhau, hoặc bỏ tab |
| Tab Màn hình Gaming | Cả category `monitor` | Lọc use case gaming |
| Tiêu đề SSD 1TB / HDD | "SSD 1024GB", "HDD 1024GB" | 1TB, 2TB, 4TB |
| Giỏ | `lastName = "Khách lẻ"`, `city = "addr1"` | Họ và thành phố là ô thật, hoặc một ô địa chỉ |
| Wishlist | Load gán `[]`, thêm giỏ không gọi API | Làm thật ở đợt 3, hoặc không tạo route |
| Đặt lại đơn | Toast "đang được phát triển" | Không vẽ nút cho đến khi làm |
| Nút Tìm kiếm | Không có handler | Enter và nút cùng một hàm |
| Slide và 4 banner dịch vụ | Không có href | Gắn link chương trình, hoặc bỏ |
| Tab khối trang chủ | Không sang danh mục | Thêm "Xem tất cả" tới đúng category và filter |
| Case trong PC builder | Lọc case bằng `attr-shared-mainboard-form-factor` | Thuộc tính form của case |

---

## 8. Tính năng bổ sung

Lấy từ trang đã mở, gắn vào đợt. Đợt 1 là cửa hàng bán được. Đợt 2 là phần khách thấy khi đặt cạnh ba shop kia. Đợt 3 chờ hợp đồng hoặc kho thứ hai.

### Đợt 2, làm sau khi đợt 1 chốt đơn thật

| Việc | Đã thấy ở đâu | Hành vi cần có |
|---|---|---|
| Chip thông số trên thẻ | GearVN in inch, tấm nền, Hz. HACOM in CPU, RAM, SSD, VGA | 3 đến 5 giá trị từ thuộc tính, không cắt từ tên |
| Giá niêm yết, giá bán, phần trăm | Cả ba shop | Hai mốc giá. Phần trăm tính, không gõ tay |
| Mã giảm trong giỏ | GearVN ghi trong hướng dẫn mua | Một mã một đơn, hạn ngày, hạn tiền, hạn số lần |
| Flash sale | GearVN collection, số lượng và khung giờ. An Phát có trang deal theo ngày | Collection có `endsAt` và suất còn |
| Bảng linh kiện PC bán sẵn | GearVN, mỗi dòng có tháng bảo hành | Sinh từ các product id đã gắn, không viết hai nơi |
| PC mẫu theo nhu cầu | GearVN: Gaming, Đồ họa, Văn phòng, AI. An Phát lưu 5 cấu hình | Preset là một build có sẵn, khách sửa tiếp |
| Chia sẻ cấu hình | GearVN tải và chia sẻ để nhân viên kiểm. An Phát có email, Facebook, bắt đăng nhập khi lưu | Link `/pc-builder?b=:id`. Admin thấy hộp thư báo giá |
| Cả bộ vào một đơn | GearVN nói mỗi món là một dòng, góc máy tách dòng | Giữ add-multi hiện có, cộng nhóm "bắt buộc" và nhóm phụ kiện |
| Ô mã và hai mức giao | GearVN: giao tiêu chuẩn hoặc siêu tốc | Hai shipping option, phí trong admin |
| Bảng trả góp | GearVN: thẻ từ 3 triệu, Fundiin 1–30 triệu trả trước 40%, HD Saison. HACOM có bảng % trả trước và số tháng. An Phát có Alepay và Home Credit | Bảng ước tính: giá sau giảm, % trả trước, số tháng, tiền mỗi kỳ, giấy tờ. Form gửi về, đơn sang "chờ gọi". Chưa gọi API tài chính |
| Bài dưới danh mục | GearVN dưới collection CPU. HACOM dưới trang laptop | Một page CMS gắn `category_slug` |
| Tra đơn không cần tài khoản | HACOM để trên header. YN đã có `/order-status` theo id | Tra bằng số điện thoại và mã, không chỉ id nội bộ |
| Zalo | An Phát đặt trên trang dựng máy. GearVN nhắc Zalo OA | Link `zalo.me` ở header và trang dựng máy |
| Hóa đơn | An Phát có trang in hóa đơn. GearVN nói flash sale vẫn có VAT | Ô trên checkout: xuất hóa đơn, tên đơn vị, mã số thuế, địa chỉ, email nhận hóa đơn |

### Đợt 3

| Việc | Điều kiện |
|---|---|
| Đánh giá sau đơn hoàn tất | Có đơn thật |
| So sánh tối đa 3 sản phẩm cùng loại | An Phát có badge So sánh |
| Tồn và giá theo chi nhánh | HACOM lọc chi nhánh. An Phát có giá riêng TP.HCM. Làm khi có kho thứ hai |
| API HD Saison, Fundiin, Alepay, Home Credit, thẻ | Có hợp đồng và phí |
| Wishlist thật | Route hiện tại là vỏ |
| Đặt lại đơn | Nút hiện tại là vỏ |

Không mở danh mục laptop, console, máy in chỉ để giống GearVN và HACOM. Catalog đang bán là PC và linh kiện.

---

## 9. Dựng máy, làm từ lệnh đầu

Máy người làm cần:

- Node.js `22.22` trở lên và nhỏ hơn `25`
- Git
- Docker, chỉ để chạy Postgres, hoặc Postgres 16 cài sẵn

Cổng mặc định của Medusa: admin và API `9000`, storefront starter `8000`. Giữ hai cổng đó trên máy dev.

### 9.1 Postgres

```bash
docker run -d --name ynstore-pg \
  -e POSTGRES_USER=ynstore \
  -e POSTGRES_PASSWORD=ynstore \
  -e POSTGRES_DB=ynstore \
  -p 5432:5432 \
  postgres:16
```

### 9.2 Tạo monorepo

Lệnh này lấy `medusajs/dtc-starter`. Backend ở `apps/backend`. Storefront Next.js ở `apps/storefront`. Admin Medusa mở ở `http://localhost:9000/app`.

```bash
npx create-medusa-app@latest ynstore \
  --with-nextjs-starter \
  --no-browser \
  --db-url postgres://ynstore:ynstore@localhost:5432/ynstore
```

Starter có catalog demo (áo, quần). Không thiết kế giao diện quanh catalog đó. Việc đầu trong admin: tạo Region Việt Nam, tiền `vnd`, giá đã gồm thuế, quốc gia `vn`. Gắn region vào sales channel. Publishable key đã được ghi vào `apps/storefront/.env.local` nếu lệnh tạo key thành công. Nếu thiếu:

```bash
# apps/storefront/.env.local
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
```

Chạy lại khi tắt máy:

```bash
cd ynstore
npm run dev
```

Hai process: backend và storefront. Đúng script nằm trong `package.json` gốc của starter. Nếu gốc không có `dev` gộp, chạy `npm run dev` trong `apps/backend` và `apps/storefront` ở hai terminal.

### 9.3 Tài khoản admin

User admin do CLI hỏi lúc tạo project. Vào `http://localhost:9000/app`. Mọi thao tác giá, tồn, đơn, mã giảm của đợt 1 làm trên admin này. Không dựng dashboard thứ hai.

### 9.4 Thứ tự code sau khi `dev` đã lên

Làm đúng số này. Chưa xong số trước thì chưa sang số sau.

1. Xóa sản phẩm demo trong admin, hoặc bỏ qua chúng bằng một collection `ynstore` và storefront chỉ query collection đó.
2. Thêm region VND như mục 9.2. Tạo một kho `default`. Shipping option "Giao hàng" phí 0 cho đơn nội địa. Payment provider để manual (chuyển khoản / tiền mặt khi nhận). Medusa gọi là manual payment hoặc system payment provider tùy bản starter. Bật provider cho phép đơn complete mà không cần cổng thẻ.
3. Tạo product type và attribute theo mục 11. Nhập 10 sản phẩm tay: 1 CPU Intel, 1 CPU AMD, 1 main LGA1700, 1 main AM5, 1 RAM DDR5, 1 VGA, 1 SSD, 1 case, 1 nguồn, 1 PC ráp sẵn. Đủ để thử lọc và thử luật lắp.
4. Storefront: layout khung (thanh trên, header, footer) với link thật ở mục 3. Bỏ icon mạng nào chưa có URL kênh.
5. Trang chủ đọc 6 khối từ một collection hoặc từ metadata, mỗi tab link "Xem tất cả" tới category đúng. Tab PC Gaming không được trùng query của PC YNStore.
6. Trang `/categories/[slug]`: lưới, sort, khoảng giá, facet, tải thêm, trạng thái lỗi và rỗng.
7. Trang `/danh-muc/[slug]`: đọc file map mục 5, 301 sang `/categories/[category]?` với query tương đương, hoặc render cùng component với filter. Sửa 7 lỗi ở mục 7 trong file map trước khi 301.
8. Trang `/products/[handle]`: gallery, biến thể, thêm giỏ, mua ngay, mô tả, giá 0 hiện Liên hệ.
9. Giỏ và checkout một trang: họ tên, điện thoại bắt buộc, email không bắt buộc, địa chỉ một ô hoặc đủ phường/quận/tỉnh, ghi chú, chọn giao hàng, chọn tiền mặt hoặc chuyển khoản. Không hardcode họ và thành phố. reCAPTCHA khi có key, không chặn dev khi thiếu key.
10. `/order-status/[code]` tra bằng mã đơn và số điện thoại.
11. Tài khoản: đăng ký, xác minh email nếu bật notification của Medusa, đăng nhập, hồ sơ, địa chỉ, đơn, đổi mật khẩu. Không làm wishlist.
12. PC builder 13 vị trí, 3 luật hiện có, slider ngân sách, PDF, PNG, Excel, thêm nhiều dòng vào giỏ.
13. Tám trang CMS chân trang, sửa được trong admin.
14. Script import Saleor, mục 14, chạy trên bản dump thật. Trước đó script phải chạy được trên 10 sản phẩm mẫu.

Tiêu chí đợt 1 xong: một khách không có tài khoản chọn một CPU, thêm giỏ, đặt với số điện thoại, thấy trang trạng thái, nhân viên thấy đơn trong admin và đổi trạng thái. Một khách dựng CPU Intel với main AM5 thì thấy câu socket không khớp và vẫn quyết định có thêm giỏ hay không. `/danh-muc/cpu-intel-core-i5` không còn tiêu đề i3.

---

## 10. Cây file sẽ thêm

Starter đã có `apps/backend` và `apps/storefront`. Thêm đúng các đường này, không tách repo.

```text
ynstore/
  packages/pc-rules/          luật thuần, không gọi mạng
    src/compat.ts
    src/money.ts
    package.json
  apps/backend/src/modules/pc-spec/
    index.ts
    service.ts
    models/component-spec.ts
    models/saved-build.ts
    migrations/
  apps/backend/src/api/store/builds/route.ts
  apps/backend/src/api/store/catalog/route.ts
  apps/backend/src/scripts/import-saleor.ts
  apps/backend/src/data/danh-muc.json     copy bảng mục 5
  apps/storefront/src/modules/yn/         UI riêng, tách khỏi demo starter
    components/site-header.tsx
    components/site-footer.tsx
    components/mega-menu.tsx
    components/product-card.tsx
    components/product-grid.tsx
    components/price.tsx
    components/add-to-cart.tsx
    components/pc-builder.tsx
    lib/api.ts
  apps/storefront/src/app/(store)/page.tsx
  apps/storefront/src/app/(store)/categories/[slug]/page.tsx
  apps/storefront/src/app/(store)/danh-muc/[slug]/page.tsx
  apps/storefront/src/app/(store)/products/[handle]/page.tsx
  apps/storefront/src/app/(store)/products/page.tsx
  apps/storefront/src/app/(store)/cart/page.tsx
  apps/storefront/src/app/(store)/pc-builder/page.tsx
  apps/storefront/src/app/(store)/pages/[slug]/page.tsx
  apps/storefront/src/app/(store)/order-status/[code]/page.tsx
  apps/storefront/src/app/(store)/accounts/login/page.tsx
  apps/storefront/src/app/(store)/accounts/register/page.tsx
  apps/storefront/src/app/(store)/accounts/page.tsx
  apps/storefront/src/app/(store)/accounts/profile/page.tsx
  apps/storefront/src/app/(store)/accounts/addresses/page.tsx
  apps/storefront/src/app/(store)/accounts/orders/page.tsx
  apps/storefront/src/app/(store)/accounts/change-password/page.tsx
```

`pnpm-workspace.yaml` hoặc `package.json` workspaces của starter phải gồm `packages/*`. `packages/pc-rules` được import từ backend và storefront.

Storefront starter để ở route group mặc định của nó. Nhóm `(store)` là mặt YN. Khi trang YN đủ, xóa trang demo (nam, nữ, áo) khỏi navigation. Đừng sửa đè file demo cho đến khi trang YN đã đặt được hàng, để còn chỗ xem API giỏ của starter hoạt động.

---

## 11. Dữ liệu

Medusa giữ Product, ProductVariant, Price (region VND, amount là số nguyên đồng, không xu), Inventory, Cart, Order, Customer, Promotion, ShippingOption, ProductCategory, ProductCollection.

Module `pc-spec` gắn thêm, một dòng một product id:

| Cột | Kiểu | Dùng cho |
|---|---|---|
| product_id | string, unique | id Medusa |
| role | enum | `cpu`, `mainboard`, `ram`, `gpu`, `ssd`, `hdd`, `psu`, `case`, `cooler`, `fan`, `monitor`, `keyboard`, `mouse`, `prebuilt`, `other` |
| brand | string | Intel, AMD, ASUS |
| socket | string | `LGA1700`, `LGA1851`, `LGA1200`, `AM4`, `AM5` |
| ram_type | string | `DDR4`, `DDR5` |
| form_factor | string | `atx`, `micro-atx`, `e-atx`, `mini-itx`, `nano-itx` |
| wattage | int null | nguồn, đơn vị W |
| tdp_w | int null | CPU hoặc mức tản chịu được |
| gpu_length_mm | int null | |
| case_gpu_max_mm | int null | |
| capacity_gb | int null | RAM, SSD, HDD |
| memory_bus_mhz | int null | |
| warranty_months | int null | |
| model_line | string | `Intel Core i5`, `RTX 5000 series` |
| use_case | string | `gaming`, `office`, `creator` |
| chips | jsonb | mảng chuỗi in trên thẻ, tối đa 5 |
| supported_sockets | jsonb | tản, main |
| supported_ram_types | jsonb | main |
| supported_forms | jsonb | case |

PC bán sẵn thêm bảng `prebuilt_part`: `prebuilt_product_id`, `part_product_id`, `qty`, `warranty_months`. Trang PDP của PC ráp đọc bảng này để vẽ bảng linh kiện. Sửa linh kiện trong PC là sửa dòng, bài mô tả không giữ một bản spec thứ hai.

`saved_build`: `id`, `customer_id` null, `title`, `budget_vnd`, `lines` jsonb `{role, product_id, qty}`, `created_at`. Link chia sẻ là id này.

Trang chủ không hardcode tab. Một record `home_block`: `key`, `title`, `tabs[]` với `label`, `category_handle`, `limit`. Seed sáu khối đúng bảng mục 4.2, trừ tab PC Gaming phải trỏ category hoặc filter riêng khi dữ liệu có.

Menu mega là dữ liệu, seed từ cây mục 4.1. Admin Medusa chưa có màn mega menu thì đợt 1 để file `apps/backend/src/data/menu.json` và một route `GET /store/yn/menu`. Đợt sau mới kéo vào admin.

Giá Liên hệ: không tạo price 0. Để product không có price trong region, storefront hiện Liên hệ và ẩn nút giỏ. Cách này khỏi lẫn với hàng 0 đồng.

---

## 12. Luật lắp máy

File `packages/pc-rules/src/compat.ts` xuất một hàm thuần:

```ts
export type Part = {
  role: string
  socket?: string | null
  ramType?: string | null
  formFactor?: string | null
  wattage?: number | null
  tdpW?: number | null
  gpuLengthMm?: number | null
  caseGpuMaxMm?: number | null
  supportedSockets?: string[]
  supportedRamTypes?: string[]
  supportedForms?: string[]
  brand?: string | null
}

export type Issue = { level: "block" | "warn"; code: string; message: string }

export function checkBuild(parts: Part[], budgetVnd?: number, totalVnd?: number): Issue[]
```

Đợt 1, ba luật đang có trên site, cộng ngân sách:

| code | Mức | Câu |
|---|---|---|
| `cpu-board-brand` | warn | Hãng CPU không khớp hãng main. Main AMD không gắn CPU Intel |
| `cpu-board-socket` | block | Socket CPU khác socket main |
| `ram-board-type` | block | DDR của RAM không nằm trong loại main hỗ trợ |
| `over-budget` | warn | Tổng vượt ngân sách, kèm số tiền |

`block` vẫn cho bấm thêm giỏ, nhưng nút bị khóa cho đến khi khách tick "Tôi vẫn muốn giữ cấu hình này". Site cũ không khóa nút. Khóa có chủ đích, tránh đơn lắp không được mà vẫn thu tiền.

Đợt 2 thêm, cùng file, không viết trong component:

| code | Mức | Luật |
|---|---|---|
| `cooler-socket` | block | `supportedSockets` của tản không chứa socket CPU |
| `case-board-form` | block | form main không nằm trong `supportedForms` của case |
| `gpu-length` | block | `gpuLengthMm` lớn hơn `caseGpuMaxMm` khi cả hai có số |
| `psu-watt` | warn | `wattage` nguồn nhỏ hơn 1.5 lần tổng TDP CPU cộng một mức ước của VGA. Khi chưa có TDP VGA, warn chứ không block |
| `ram-slots` | warn | số thanh RAM nhiều hơn số khe, khi dữ liệu có đếm khe |

Không kiểm tương thích bằng regex trên tên sản phẩm. Thiếu field thì luật đó bỏ qua và trả `warn` mã `missing-spec`, câu nêu field nào trống. Nhân viên thấy danh sách sản phẩm thiếu spec trong admin bằng một bộ lọc `role` có mà `socket` trống.

Tiền: `packages/pc-rules/src/money.ts` format `vi-VN`, `VND`, `maximumFractionDigits: 0`. Mọi giá trên UI đi qua hàm này.

---

## 13. Route bản mới

Giữ URL đang index.

| URL | File |
|---|---|
| `/` | `(store)/page.tsx` |
| `/categories/:slug` | `(store)/categories/[slug]/page.tsx` |
| `/danh-muc/:slug` | đọc map, `redirect()` 301 sang category kèm query |
| `/products/:handle` | PDP. Handle lấy từ slug Saleor khi import |
| `/products?search=` | trang tìm |
| `/cart` | giỏ và checkout |
| `/pc-builder` | builder. `?b=` mở saved build |
| `/pages/:slug` | CMS. Tám slug cũ giữ nguyên |
| `/order-status/:code` | tra đơn |
| `/accounts/login` | |
| `/accounts/register` | |
| `/accounts/verify` | |
| `/accounts/forgot-password` | |
| `/accounts/reset-password` | |
| `/accounts` | tổng quan |
| `/accounts/profile` | |
| `/accounts/addresses` | |
| `/accounts/orders` | |
| `/accounts/change-password` | |
| `/collections/:handle` | chỉ khi import còn collection. Không thì 404 |

Bỏ `/test`, `/components`, `/cart%20copy`, `/products/1`, `/accounts/wishlist`.

Query danh sách sau redirect, ví dụ Core i5:

```text
/categories/cpu-intel?model=Intel%20Core%20i5
```

Sidebar đọc cùng query đó để tick sẵn. Người làm không được tạo 126 page component.

API storefront tự thêm, đặt sau publishable key của Medusa:

| Path | Việc |
|---|---|
| `GET /store/yn/menu` | cây mega menu |
| `GET /store/yn/home` | sáu khối và tab |
| `GET /store/yn/filters/:category` | facet đếm số, thay hai API attribute cũ |
| `POST /store/yn/builds` | lưu cấu hình, trả id |
| `GET /store/yn/builds/:id` | mở lại |
| `POST /store/yn/builds/:id/excel` | file Excel |
| `GET /store/yn/orders/lookup?phone&code` | tra đơn |

Giỏ, sản phẩm, khách dùng Store API có sẵn của Medusa (`/store/products`, `/store/carts`). Không viết lại CRUD đó.

---

## 14. Nhập từ Saleor

Chạy khi đã có bản ghi GraphQL hoặc database read-only. Không chặn đợt code bằng việc chờ dump. Script phải nhận file JSON xuất sẵn.

`apps/backend/src/scripts/import-saleor.ts` làm lần lượt:

1. Category: `name`, `slug`, `parent`. Slug giữ nguyên để URL không đổi.
2. Product: `name`, `slug` thành handle, mô tả Editor.js chuyển sang HTML một lần (giữ text và ảnh, bỏ cấu trúc block nếu không viết renderer). Ảnh tải về hoặc giữ URL cũ trong metadata `legacy_image_url` đến khi tải xong.
3. Variant: SKU, giá gross VND sang amount số nguyên.
4. Attribute Saleor map vào cột `pc-spec` theo bảng slug dưới. Giá trị không map được thì vào `chips` và một cột `raw_attributes` jsonb để không mất.
5. Tồn: một kho. Không có số thì để 0 và ẩn nút giỏ.
6. Page CMS: tám slug, HTML từ Editor.js.
7. Không nhập đơn cũ vào luồng đơn mới. Giữ file export đơn để đối soát ngoài hệ thống.
8. In báo cáo: số sản phẩm thiếu socket theo role `cpu` và `mainboard`. Đó là hàng nhân viên phải điền trước khi bật luật block trên production.

Map attribute Saleor đã thấy trong bundle sang cột mới:

| Slug Saleor | Cột |
|---|---|
| `attr-shared-cpu-intel-socket`, `attr-shared-cpu-amd-socket` | `socket` |
| `cpu-intel-model`, `cpu-amd-model` | `model_line` |
| `cpu-intel-generation`, `cpu-amd-generation` | metadata `generation` |
| `attr-shared-ram-type` | `ram_type` |
| `attr-shared-ram-supported-type` | `supported_ram_types` |
| `attr-shared-common-memory-capacity` | `capacity_gb` |
| `attr-shared-common-storage-capacity` | `capacity_gb` |
| `attr-shared-psu-wattage` | `wattage` |
| `attr-shared-mainboard-form-factor` | `form_factor` |
| `attr-shared-cooling-supported-sockets` | `supported_sockets` |
| `attr-shared-cooling-tdp-rating` | `tdp_w` |
| `attr-shared-monitor-size` | metadata `size_inch` |
| `attr-shared-common-use-case` | `use_case` |

Chạy script:

```bash
cd apps/backend
npx medusa exec ./src/scripts/import-saleor.ts
```

Biến môi trường: `SALEOR_EXPORT=./src/data/saleor-export.json`. Không nhét token Saleor vào git. File export để máy local.

---

## 15. Admin nhân viên dùng

Đợt 1, màn có sẵn của Medusa:

- Sản phẩm, ảnh, giá region VND, SKU, tồn kho `default`
- Danh mục
- Đơn: nhận đơn, ghi chú, đổi trạng thái fulfillment
- Khách
- Shipping option
- Trang CMS nếu dùng module page của Medusa. Nếu starter không có page, tám trang để trong `data/pages.json` và một route store đọc file, sửa bằng PR cho đến khi có màn. Đừng block đợt 1 vì màn CMS.

Đợt 1 thêm một trang admin custom duy nhất: "Thông số linh kiện", form các cột mục 11 gắn với product. Không có trang này thì nhân viên không điền được socket và luật lắp vô nghĩa.

Trạng thái đơn nhân viên nhìn, map từ fulfillment và payment của Medusa, nhãn tiếng Việt:

| Nhãn | Ý |
|---|---|
| Mới | đơn vừa complete |
| Đang gọi | nhân viên đã nhận, chưa chốt |
| Đã chốt | khách xác nhận qua điện thoại |
| Đang gói | |
| Đã giao | |
| Hoàn tất | |
| Hủy | |

Đợt 2 thêm màn: mã giảm (dùng Promotion của Medusa), flash sale, hộp thư `saved_build`, phí giao thường và giao nhanh, bậc trả góp.

Đợt 3 thêm chi nhánh.

---

## 16. Việc cố tình chưa làm

- Cổng thẻ, ví, API công ty tài chính
- Nhiều kho, giá theo tỉnh
- Đánh giá, so sánh, wishlist
- Đặt lại đơn
- Laptop và ngành khác
- Live chat tự viết. Zalo là link
- Tìm kiếm riêng Meilisearch. Đợt 1 dùng `q` của Store API. Đo lại khi danh mục vượt vài nghìn SKU và ô tìm chậm
- App mobile
- Đa ngôn ngữ. `languageCode` cũ luôn `VI`

---

## 17. Kiểm trước khi coi một việc là xong

Làm trên storefront `localhost:8000`, không chỉ nhìn mỗi admin.

1. Trang chủ mobile khoảng 390px và desktop khoảng 1280px. Mobile không vỡ header. Desktop có mega menu và bấm được một lá `/danh-muc` rồi ra đúng danh sách.
2. `/danh-muc/cpu-intel-core-i5` tiêu đề Intel Core i5 và chỉ còn CPU i5.
3. `/danh-muc/ram-8gb` ra RAM 8GB.
4. Thẻ giá trống hiện Liên hệ và không có nút giỏ.
5. Thêm một món còn hàng, ảnh không cần bay, nhưng số trên icon giỏ tăng và `/cart` có dòng đó.
6. Giỏ trống có câu riêng. Đặt thiếu số điện thoại thì không tạo đơn.
7. Đặt đủ thông tin thì có mã trên `/order-status` và có đơn trong admin.
8. PC builder: CPU Intel và main AM5 ra lỗi socket. CPU Intel và main LGA1700 cùng DDR5 với RAM DDR5 thì không ra lỗi ba luật đợt 1.
9. Xuất PDF hoặc PNG có đủ dòng đã chọn và tổng tiền.
10. Đăng ký, đăng nhập, thêm địa chỉ, thấy địa chỉ đó trong giỏ.
11. Footer tám link CMS mở được, không 404.
