export type MenuNode = {
  id?: string
  label: string
  href: string
  hidden?: boolean
  children?: MenuNode[]
}

export const mainMenu: MenuNode[] = [
  { label: "PC/Máy bàn", href: "/categories/pc-desktop", children: [
    { label: "PC YNStore", href: "/categories/pc-ynstore", children: [
      { label: "PC < 10 triệu", href: "/danh-muc/pc-ynstore-duoi-10-trieu" },
      { label: "PC 10-12 triệu", href: "/danh-muc/pc-ynstore-10-12-trieu" },
      { label: "PC 12-15 triệu", href: "/danh-muc/pc-ynstore-12-15-trieu" },
      { label: "PC 15-20 triệu", href: "/danh-muc/pc-ynstore-15-20-trieu" },
      { label: "PC 20-30 triệu", href: "/danh-muc/pc-ynstore-20-30-trieu" },
      { label: "PC 30-40 triệu", href: "/danh-muc/pc-ynstore-30-40-trieu" },
      { label: "PC 40-50 triệu", href: "/danh-muc/pc-ynstore-40-50-trieu" },
      { label: "PC > 50 triệu", href: "/danh-muc/pc-ynstore-lon-hon-50-trieu" },
    ] },
    { label: "PC Gaming", href: "/danh-muc/pc-gaming", children: [
      { label: "PC Gaming 10-15 triệu", href: "/danh-muc/pc-gaming-10-15-trieu" },
      { label: "PC Gaming 15-20 triệu", href: "/danh-muc/pc-gaming-15-20-trieu" },
      { label: "PC Gaming 20-30 triệu", href: "/danh-muc/pc-gaming-20-30-trieu" },
      { label: "PC Gaming 30-40 triệu", href: "/danh-muc/pc-gaming-30-40-trieu" },
      { label: "PC Gaming 40-50 triệu", href: "/danh-muc/pc-gaming-40-50-trieu" },
      { label: "PC Gaming > 50 triệu", href: "/danh-muc/pc-gaming-lon-hon-50-trieu" },
    ] },
    { label: "PC Văn phòng", href: "/danh-muc/pc-van-phong", children: [
      { label: "PC Văn phòng < 10 triệu", href: "/danh-muc/pc-van-phong-duoi-10-trieu" },
      { label: "PC Văn phòng 10-15 triệu", href: "/danh-muc/pc-van-phong-10-15-trieu" },
      { label: "PC Văn phòng 15-20 triệu", href: "/danh-muc/pc-van-phong-15-20-trieu" },
      { label: "PC Văn phòng > 20 triệu", href: "/danh-muc/pc-van-phong-lon-hon-20-trieu" },
    ] },
    { label: "PC Đồ họa", href: "/danh-muc/pc-do-hoa", children: [
      { label: "PC Đồ họa 10-15 triệu", href: "/danh-muc/pc-do-hoa-10-15-trieu" },
      { label: "PC Đồ họa 15-20 triệu", href: "/danh-muc/pc-do-hoa-15-20-trieu" },
      { label: "PC Đồ họa 20-30 triệu", href: "/danh-muc/pc-do-hoa-20-30-trieu" },
      { label: "PC Đồ họa 30-40 triệu", href: "/danh-muc/pc-do-hoa-30-40-trieu" },
      { label: "PC Đồ họa 40-50 triệu", href: "/danh-muc/pc-do-hoa-40-50-trieu" },
      { label: "PC Đồ họa > 50 triệu", href: "/danh-muc/pc-do-hoa-lon-hon-50-trieu" },
    ] },
  ] },
  { label: "Linh kiện máy tính", href: "/categories/linh-kien-may-tinh", children: [
    { label: "CPU Intel", href: "/categories/cpu-intel", children: [
      { label: "Intel Core i3", href: "/danh-muc/cpu-intel-core-i3" },
      { label: "Intel Core i5", href: "/danh-muc/cpu-intel-core-i5" },
      { label: "Intel Core i7", href: "/danh-muc/cpu-intel-core-i7" },
      { label: "Intel Core i9", href: "/danh-muc/cpu-intel-core-i9" },
      { label: "Socket 1700", href: "/danh-muc/cpu-intel-socket-1700" },
      { label: "Socket 1200", href: "/danh-muc/cpu-intel-socket-1200" },
      { label: "Socket 1851", href: "/danh-muc/cpu-intel-socket-1851" },
      { label: "Thế hệ 12", href: "/danh-muc/cpu-intel-12th-gen" },
      { label: "Thế hệ 13", href: "/danh-muc/cpu-intel-13th-gen" },
      { label: "Thế hệ 14", href: "/danh-muc/cpu-intel-14th-gen" },
    ] },
    { label: "CPU AMD", href: "/categories/cpu-amd", children: [
      { label: "AMD Ryzen 3", href: "/danh-muc/cpu-amd-ryzen-3" },
      { label: "AMD Ryzen 5", href: "/danh-muc/cpu-amd-ryzen-5" },
      { label: "AMD Ryzen 7", href: "/danh-muc/cpu-amd-ryzen-7" },
      { label: "AMD Ryzen 9", href: "/danh-muc/cpu-amd-ryzen-9" },
      { label: "Socket AM4", href: "/danh-muc/cpu-amd-socket-am4" },
      { label: "Socket AM5", href: "/danh-muc/cpu-amd-socket-am5" },
      { label: "4th Gen (Zen 3)", href: "/danh-muc/cpu-amd-generation-amd-ryzen-4th-gen" },
      { label: "5th Gen (Zen 4)", href: "/danh-muc/cpu-amd-generation-amd-ryzen-5th-gen" },
    ] },
    { label: "Mainboard", href: "/categories/mainboard", children: [
      { label: "Mainboard Intel", href: "/categories/mainboard-intel" },
      { label: "Socket 1700", href: "/danh-muc/mainboard-intel-socket-1700" },
      { label: "Socket 1200", href: "/danh-muc/mainboard-intel-socket-1200" },
      { label: "Socket 1851", href: "/danh-muc/mainboard-intel-socket-1851" },
      { label: "Mainboard AMD", href: "/categories/mainboard-amd" },
      { label: "Socket AM4", href: "/danh-muc/mainboard-amd-socket-am4" },
      { label: "Socket AM5", href: "/danh-muc/mainboard-amd-socket-am5" },
    ] },
    { label: "RAM", href: "/categories/ram", children: [
      { label: "RAM DDR4", href: "/danh-muc/ram-ddr4" },
      { label: "RAM DDR5", href: "/danh-muc/ram-ddr5" },
      { label: "RAM 8GB", href: "/danh-muc/ram-8gb" },
      { label: "RAM 16GB", href: "/danh-muc/ram-16gb" },
      { label: "RAM 32GB", href: "/danh-muc/ram-32gb" },
      { label: "RAM 64GB", href: "/danh-muc/ram-64gb" },
    ] },
  ] },
  { label: "Card/VGA", href: "/categories/vga-card-do-hoa", children: [
    { label: "VGA NVIDIA", href: "/categories/vga-nvidia", children: [
      { label: "GTX", href: "/danh-muc/vga-nvidia-gtx" },
      { label: "RTX 2000 Series", href: "/danh-muc/vga-nvidia-rtx-2000-series" },
      { label: "RTX 3000 Series", href: "/danh-muc/vga-nvidia-rtx-3000-series" },
      { label: "RTX 4000 Series", href: "/danh-muc/vga-nvidia-rtx-4000-series" },
      { label: "RTX 5000 Series", href: "/danh-muc/vga-nvidia-rtx-5000-series" },
    ] },
    { label: "VGA AMD", href: "/categories/vga-amd", children: [
      { label: "RX 9000 Series", href: "/danh-muc/vga-amd-rx-9000-series" },
      { label: "RX 7000 Series", href: "/danh-muc/vga-amd-rx-7000-series" },
      { label: "RX 6000 Series", href: "/danh-muc/vga-amd-rx-6000-series" },
      { label: "RX 5000 Series", href: "/danh-muc/vga-amd-rx-5000-series" },
      { label: "RX 500 Series", href: "/danh-muc/vga-amd-rx-500-series" },
    ] },
  ] },
  { label: "Lưu trữ HDD & SSD", href: "/categories/luu-tru", children: [
    { label: "SSD", href: "/categories/ssd", children: [
      { label: "SSD SATA", href: "/categories/ssd-sata" },
      { label: "SSD NVMe", href: "/categories/ssd-nvme" },
      { label: "SSD 256GB", href: "/danh-muc/ssd-256gb" },
      { label: "SSD 512GB", href: "/danh-muc/ssd-512gb" },
      { label: "SSD 1TB", href: "/danh-muc/ssd-1tb" },
      { label: "SSD 2TB", href: "/danh-muc/ssd-2tb" },
    ] },
    { label: "HDD", href: "/categories/hdd", children: [
      { label: "HDD 1TB", href: "/danh-muc/hdd-1tb" },
      { label: "HDD 2TB", href: "/danh-muc/hdd-2tb" },
      { label: "HDD 4TB", href: "/danh-muc/hdd-4tb" },
    ] },
    { label: "USB", href: "/categories/usb" },
  ] },
  { label: "Màn hình", href: "/categories/monitor", children: [
    { label: "Kích thước", href: "/categories/monitor", children: [
      { label: "Màn hình < 22 inch", href: "/danh-muc/man-hinh-duoi-22-inch" },
      { label: "Màn hình 22-23 inch", href: "/danh-muc/man-hinh-22-23-inch" },
      { label: "Màn hình 23-24 inch", href: "/danh-muc/man-hinh-23-24-inch" },
      { label: "Màn hình 24-25 inch", href: "/danh-muc/man-hinh-24-25-inch" },
      { label: "Màn hình 25-26 inch", href: "/danh-muc/man-hinh-25-26-inch" },
      { label: "Màn hình 26-27 inch", href: "/danh-muc/man-hinh-26-27-inch" },
      { label: "Màn hình 27-32 inch", href: "/danh-muc/man-hinh-27-32-inch" },
      { label: "Màn hình > 32 inch", href: "/danh-muc/man-hinh-tren-32-inch" },
    ] },
    { label: "Theo giá", href: "/categories/monitor", children: [
      { label: "Màn hình < 2 triệu", href: "/danh-muc/man-hinh-duoi-2-trieu" },
      { label: "Màn hình 2-3 triệu", href: "/danh-muc/man-hinh-2-3-trieu" },
      { label: "Màn hình 3-4 triệu", href: "/danh-muc/man-hinh-3-4-trieu" },
      { label: "Màn hình 4-5 triệu", href: "/danh-muc/man-hinh-4-5-trieu" },
      { label: "Màn hình 5-10 triệu", href: "/danh-muc/man-hinh-5-10-trieu" },
      { label: "Màn hình 10-15 triệu", href: "/danh-muc/man-hinh-10-15-trieu" },
      { label: "Màn hình 15-20 triệu", href: "/danh-muc/man-hinh-15-20-trieu" },
      { label: "Màn hình > 20 triệu", href: "/danh-muc/man-hinh-lon-hon-20-trieu" },
    ] },
    { label: "Tần số quét", href: "/categories/monitor", children: [
      { label: "Màn hình < 100Hz", href: "/danh-muc/man-hinh-duoi-100hz" },
      { label: "Màn hình 100Hz-144Hz", href: "/danh-muc/man-hinh-100-144hz" },
      { label: "Màn hình 144Hz-165Hz", href: "/danh-muc/man-hinh-144hz-165hz" },
      { label: "Màn hình 165Hz-240Hz", href: "/danh-muc/man-hinh-165hz-240hz" },
      { label: "Màn hình > 240Hz", href: "/danh-muc/man-hinh-tren-240hz" },
    ] },
    { label: "Độ phân giải", href: "/categories/monitor", children: [
      { label: "Màn hình Full HD", href: "/danh-muc/man-hinh-full-hd" },
      { label: "Màn hình 2K", href: "/danh-muc/man-hinh-2k" },
      { label: "Màn hình 4K UHD", href: "/danh-muc/man-hinh-4k" },
    ] },
    { label: "Nhu cầu sử dụng", href: "/categories/monitor", children: [
      { label: "Màn hình Gaming", href: "/danh-muc/man-hinh-gaming" },
      { label: "Màn hình Văn phòng", href: "/danh-muc/man-hinh-van-phong" },
      { label: "Màn hình Đồ họa", href: "/danh-muc/man-hinh-do-hoa" },
      { label: "Màn hình cong Ultrawide", href: "/danh-muc/man-hinh-cong-ultrawide" },
    ] },
  ] },
  { label: "Gaming Gear & Phụ kiện", href: "/categories/gaming-gear-va-phu-kien", children: [
    { label: "Chuột", href: "/categories/mouse", children: [
      { label: "Chuột Gaming", href: "/danh-muc/chuot-gaming" },
      { label: "Chuột Văn phòng", href: "/danh-muc/chuot-van-phong" },
      { label: "Chuột Wireless", href: "/danh-muc/chuot-wireless" },
      { label: "Chuột Bluetooth", href: "/danh-muc/chuot-bluetooth" },
    ] },
    { label: "Bàn phím", href: "/categories/keyboard", children: [
      { label: "Bàn phím cơ", href: "/danh-muc/ban-phim-co" },
      { label: "Bàn phím bluetooth", href: "/danh-muc/ban-phim-bluetooth" },
      { label: "Bàn phím wireless", href: "/danh-muc/ban-phim-wireless" },
      { label: "Bàn phím Hotswap", href: "/danh-muc/ban-phim-hotswap" },
      { label: "Bàn phím 75%", href: "/danh-muc/ban-phim-75-percent" },
      { label: "Full size", href: "/danh-muc/ban-phim-full-size" },
      { label: "Tenkeyless TKL", href: "/danh-muc/ban-phim-tenkeyless-tkl" },
    ] },
    { label: "Tai nghe", href: "/categories/headset", children: [
      { label: "Tai nghe không dây", href: "/danh-muc/tai-nghe-khong-day" },
    ] },
    { label: "Ngoại vi", href: "/categories/ngoai-vi", children: [
      { label: "Loa", href: "/categories/speaker" },
      { label: "Game Controller", href: "/categories/game-controller" },
      { label: "Webcam", href: "/categories/webcam" },
      { label: "Cáp đầu chuyển", href: "/categories/adapter-cable" },
      { label: "Dây cáp", href: "/categories/cable" },
    ] },
    { label: "Phụ kiện", href: "/categories/phu-kien", children: [
      { label: "Bàn", href: "/categories/desk" },
      { label: "Ghế", href: "/categories/chair" },
      { label: "Giá đỡ màn hình", href: "/categories/arm-monitor-stand" },
      { label: "Lót chuột", href: "/categories/mousepad" },
    ] },
  ] },
  { label: "Case/Nguồn/Tản nhiệt", href: "/categories/case-psu-cooling", children: [
    { label: "Case", href: "/categories/pc-case", children: [
      { label: "Case ATX", href: "/danh-muc/pc-case-atx" },
      { label: "Case Micro ATX", href: "/danh-muc/pc-case-micro-atx" },
      { label: "Case E-ATX", href: "/danh-muc/pc-case-e-atx" },
    ] },
    { label: "Nguồn", href: "/categories/psu", children: [
      { label: "Nguồn < 500w", href: "/danh-muc/nguon-nho-hon-500w" },
      { label: "Nguồn 500W-600W", href: "/danh-muc/nguon-500w-600w" },
      { label: "Nguồn 650W-750W", href: "/danh-muc/nguon-650w-750w" },
      { label: "Nguồn 800W-900W", href: "/danh-muc/nguon-800w-900w" },
      { label: "Nguồn 950W-1000W", href: "/danh-muc/nguon-950w-1000w" },
    ] },
    { label: "Tản nhiệt", href: "/categories/cooling", children: [
      { label: "Tản nhiệt khí", href: "/categories/air-cooling" },
      { label: "Tản nhiệt nước AIO", href: "/categories/liquid-cooling" },
      { label: "Quạt case", href: "/categories/case-fan" },
    ] },
  ] },
]
