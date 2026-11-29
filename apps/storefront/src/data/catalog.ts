export type SampleProduct = {
  handle: string
  name: string
  price: number | null
  category: string
  useCase?: "gaming" | "office" | "creator"
  chips: string[]
}

/** Dữ liệu mẫu để dựng giao diện. Giá và tồn thật sẽ lấy từ Medusa. */
export const sampleProducts: SampleProduct[] = [
  {
    handle: "pc-ynstore-van-phong-a",
    name: "PC YNSTORE Văn phòng A | Core i5 14400, 16GB, SSD 512GB",
    price: 10990000,
    category: "pc-ynstore",
    useCase: "office",
    chips: ["Core i5", "16GB", "SSD 512GB"],
  },
  {
    handle: "pc-ynstore-hunt-a",
    name: "PC YNSTORE Hunt A | Ryzen 5 7500F, RTX 3050, 16GB, SSD 512GB",
    price: 16490000,
    category: "pc-ynstore",
    useCase: "gaming",
    chips: ["Ryzen 5", "RTX 3050", "16GB"],
  },
  {
    handle: "pc-ynstore-do-hoa-b",
    name: "PC YNSTORE Đồ họa B | Core i7 14700F, RTX 5070, 32GB",
    price: 42990000,
    category: "pc-ynstore",
    useCase: "creator",
    chips: ["Core i7", "RTX 5070", "32GB"],
  },
  {
    handle: "cpu-intel-i5-14400f",
    name: "CPU Intel Core i5 14400F | 10 nhân 16 luồng, LGA 1700",
    price: 4290000,
    category: "cpu-intel",
    chips: ["LGA1700", "10 nhân", "Tray"],
  },
  {
    handle: "cpu-amd-r5-7500f",
    name: "CPU AMD Ryzen 5 7500F | 6 nhân 12 luồng, AM5",
    price: 3990000,
    category: "cpu-amd",
    chips: ["AM5", "6 nhân", "DDR5"],
  },
  {
    handle: "mainboard-b760m",
    name: "Mainboard ASUS B760M DDR5",
    price: 3290000,
    category: "mainboard-intel",
    chips: ["LGA1700", "DDR5", "mATX"],
  },
  {
    handle: "mainboard-b650m",
    name: "Mainboard ASUS B650M DDR5",
    price: 3490000,
    category: "mainboard-amd",
    chips: ["AM5", "DDR5", "mATX"],
  },
  {
    handle: "ram-ddr5-16",
    name: "RAM DDR5 16GB 6000MHz",
    price: 1390000,
    category: "ram",
    chips: ["DDR5", "16GB", "6000MHz"],
  },
  {
    handle: "vga-rtx-5060",
    name: "VGA ASUS Dual GeForce RTX 5060 8GB",
    price: 9990000,
    category: "vga-nvidia",
    chips: ["8GB", "GDDR7", "Dual fan"],
  },
  {
    handle: "vga-rx-7600",
    name: "VGA ASRock Radeon RX 7600 8GB",
    price: 6990000,
    category: "vga-amd",
    chips: ["8GB", "GDDR6", "2 fan"],
  },
  {
    handle: "ssd-1tb-nvme",
    name: "SSD NVMe 1TB PCIe Gen4",
    price: 1790000,
    category: "ssd",
    chips: ["1TB", "NVMe", "Gen4"],
  },
  {
    handle: "hdd-2tb",
    name: "HDD 2TB 7200rpm",
    price: 1490000,
    category: "hdd",
    chips: ["2TB", "3.5 inch", "7200rpm"],
  },
  {
    handle: "psu-750w",
    name: "Nguồn 750W 80 Plus Bronze",
    price: 1690000,
    category: "psu",
    chips: ["750W", "Bronze"],
  },
  {
    handle: "case-atx-air",
    name: "Case ATX kèm 4 quạt",
    price: 1290000,
    category: "pc-case",
    chips: ["ATX", "4 fan"],
  },
  {
    handle: "tan-nhiet-khi",
    name: "Tản nhiệt khí tháp đơn",
    price: 490000,
    category: "cooling",
    chips: ["Khí", "120mm"],
  },
  {
    handle: "quat-case-120",
    name: "Quạt case 120mm",
    price: 159000,
    category: "case-fan",
    chips: ["120mm"],
  },
  {
    handle: "man-hinh-24-180",
    name: "Màn hình 24 inch IPS 180Hz",
    price: 3290000,
    category: "monitor",
    chips: ["24 inch", "IPS", "180Hz"],
  },
  {
    handle: "ban-phim-co",
    name: "Bàn phím cơ 75%",
    price: 890000,
    category: "keyboard",
    chips: ["Cơ", "75%"],
  },
  {
    handle: "chuot-khong-day",
    name: "Chuột không dây",
    price: 490000,
    category: "mouse",
    chips: ["Wireless"],
  },
  {
    handle: "tai-nghe",
    name: "Tai nghe có mic",
    price: 690000,
    category: "headset",
    chips: ["Có mic"],
  },
  {
    handle: "loa-may-tinh",
    name: "Loa vi tính 2.0",
    price: null,
    category: "speaker",
    chips: ["2.0"],
  },
  {
    handle: "gia-do-man-hinh",
    name: "Giá đỡ màn hình kẹp bàn",
    price: 450000,
    category: "arm-monitor-stand",
    chips: ["17-32 inch"],
  },
]

export const highlightCategories: { label: string; href: string }[] = [
  { label: "PC YNStore", href: "/categories/pc-ynstore" },
  { label: "Màn hình", href: "/categories/monitor" },
  { label: "Card đồ họa", href: "/categories/vga-card-do-hoa" },
  { label: "Mainboard", href: "/categories/mainboard" },
  { label: "CPU", href: "/categories/cpu" },
  { label: "RAM", href: "/categories/ram" },
  { label: "SSD", href: "/categories/ssd" },
  { label: "HDD", href: "/categories/hdd" },
  { label: "Nguồn", href: "/categories/psu" },
  { label: "PC Case", href: "/categories/pc-case" },
  { label: "Tản nhiệt", href: "/categories/cooling" },
  { label: "Bàn phím", href: "/categories/keyboard" },
  { label: "Chuột", href: "/categories/mouse" },
  { label: "Tai nghe", href: "/categories/headset" },
  { label: "Loa", href: "/categories/speaker" },
  { label: "Quạt Case", href: "/categories/case-fan" },
]

export type HomeTab = {
  label: string
  href: string
  category: string
  useCase?: "gaming" | "office" | "creator"
}

export const homeBlocks: { title: string; tabs: HomeTab[] }[] = [
  {
    title: "PC nổi bật",
    tabs: [
      { label: "PC YNStore", href: "/categories/pc-ynstore", category: "pc-ynstore" },
      {
        label: "PC Gaming",
        href: "/danh-muc/pc-gaming",
        category: "pc-ynstore",
        useCase: "gaming",
      },
    ],
  },
  {
    title: "Linh kiện",
    tabs: [
      { label: "VGA AMD", href: "/categories/vga-amd", category: "vga-amd" },
      { label: "VGA NVIDIA", href: "/categories/vga-nvidia", category: "vga-nvidia" },
      { label: "CPU Intel", href: "/categories/cpu-intel", category: "cpu-intel" },
      { label: "Mainboard Intel", href: "/categories/mainboard-intel", category: "mainboard-intel" },
      { label: "CPU AMD", href: "/categories/cpu-amd", category: "cpu-amd" },
      { label: "Mainboard AMD", href: "/categories/mainboard-amd", category: "mainboard-amd" },
    ],
  },
  {
    title: "RAM và lưu trữ",
    tabs: [
      { label: "RAM", href: "/categories/ram", category: "ram" },
      { label: "SSD", href: "/categories/ssd", category: "ssd" },
      { label: "HDD", href: "/categories/hdd", category: "hdd" },
    ],
  },
  {
    title: "Vỏ máy, nguồn, tản",
    tabs: [
      { label: "PC Case", href: "/categories/pc-case", category: "pc-case" },
      { label: "Tản nhiệt", href: "/categories/cooling", category: "cooling" },
      { label: "Nguồn", href: "/categories/psu", category: "psu" },
      { label: "Quạt Case", href: "/categories/case-fan", category: "case-fan" },
    ],
  },
  {
    title: "Màn hình",
    tabs: [
      { label: "Màn hình", href: "/categories/monitor", category: "monitor" },
      {
        label: "Giá đỡ màn hình",
        href: "/categories/arm-monitor-stand",
        category: "arm-monitor-stand",
      },
    ],
  },
  {
    title: "Gear và phụ kiện",
    tabs: [
      { label: "Chuột", href: "/categories/mouse", category: "mouse" },
      { label: "Bàn phím", href: "/categories/keyboard", category: "keyboard" },
      { label: "Tai nghe", href: "/categories/headset", category: "headset" },
      { label: "Loa", href: "/categories/speaker", category: "speaker" },
    ],
  },
]

export const builderSlots: { name: string; href: string }[] = [
  { name: "CPU", href: "/categories/cpu" },
  { name: "Mainboard", href: "/categories/mainboard" },
  { name: "RAM", href: "/categories/ram" },
  { name: "Card màn hình", href: "/categories/vga-card-do-hoa" },
  { name: "Ổ cứng SSD", href: "/categories/ssd" },
  { name: "Ổ cứng HDD", href: "/categories/hdd" },
  { name: "Nguồn", href: "/categories/psu" },
  { name: "Case", href: "/categories/pc-case" },
  { name: "Quạt case", href: "/categories/case-fan" },
  { name: "Tản nhiệt", href: "/categories/cooling" },
  { name: "Màn hình", href: "/categories/monitor" },
  { name: "Bàn phím", href: "/categories/keyboard" },
  { name: "Chuột", href: "/categories/mouse" },
]

export const cmsPages: Record<string, { title: string; body: string }> = {
  "chinh-sach-bao-hanh-doi-tra": {
    title: "Chính sách đổi trả và bảo hành",
    body: "Nội dung chính sách sẽ nhập từ trang CMS hiện tại. Bản này giữ đúng đường dẫn để không mất trang đang được index.",
  },
  "huong-dan-dat-hang": {
    title: "Hướng dẫn đặt hàng",
    body: "Chọn sản phẩm, thêm vào giỏ, để lại số điện thoại và địa chỉ. Nhân viên gọi xác nhận trước khi giao.",
  },
  "chinh-sach-van-chuyen": {
    title: "Chính sách vận chuyển",
    body: "Phí giao thường và giao nhanh sẽ khai trong admin. Trang này là chỗ khách đọc điều kiện nhận hàng.",
  },
  "chinh-sach-thanh-toan": {
    title: "Chính sách thanh toán",
    body: "Đợt đầu nhận tiền mặt khi giao và chuyển khoản. Cổng thẻ và trả góp để sau, khi có hợp đồng.",
  },
  "gioi-thieu": {
    title: "Giới thiệu",
    body: "YN Store bán PC lắp sẵn, linh kiện và phụ kiện. Trang giới thiệu đầy đủ sẽ chuyển từ nội dung đang chạy.",
  },
  "thong-tin-lien-he": {
    title: "Liên hệ",
    body: "Điện thoại 0901 437 001. Email support@ynstore.vn.",
  },
  "dieu-khoan-dich-vu": {
    title: "Điều khoản dịch vụ",
    body: "Điều khoản sử dụng website sẽ nhập lại từ trang đang chạy, giữ nguyên slug.",
  },
  "chinh-sach-bao-mat": {
    title: "Chính sách bảo mật",
    body: "Thông tin đặt hàng chỉ dùng để giao hàng và chăm sóc đơn. Bản đầy đủ sẽ nhập từ CMS cũ.",
  },
}
