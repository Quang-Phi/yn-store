import opsFile from "./catalog-ops.json"

import type { CatalogOpsFile, CreatedProduct } from "@/lib/catalog-ops"
import { defaultStock } from "@/lib/stock"

export type SampleProduct = {
  handle: string
  name: string
  price: number | null
  compareAt?: number
  category: string
  useCase?: "gaming" | "office" | "creator"
  chips: string[]
  image: string
  badge?: string
  stock: number
  images?: string[]
  hidden?: boolean
  custom?: boolean
}

type SeedProduct = Omit<SampleProduct, "stock" | "images" | "hidden" | "custom">

const I = {
  pcA: "/media/pc-a.jpg",
  pcB: "/media/pc-b.jpg",
  pcC: "/media/pc-c.jpg",
  case: "/media/fan.jpg",
  rgb: "/media/ssd.jpg",
  setup: "/media/setup.jpg",
  desk: "/media/hero.jpg",
  gpu: "/media/gpu-a.jpg",
  cooler: "/media/psu.jpg",
  board: "/media/board.jpg",
  old: "/media/hdd.jpg",
  intel: "/media/cpu.jpg",
  ryzen: "/media/nvme.jpg",
  ram: "/media/ram.jpg",
  kb: "/media/kb-b.jpg",
  kbOffice: "/media/kb.jpg",
  mouse: "/media/mouse.jpg",
  monitor: "/media/monitor.jpg",
  headset: "/media/headset-b.jpg",
  headsetB: "/media/headset.jpg",
  speaker: "/media/speaker.jpg",
} as const

type UseCase = SampleProduct["useCase"]

function row(
  category: string,
  handle: string,
  name: string,
  price: number | null,
  chips: string[],
  image: string,
  extra?: { compareAt?: number; badge?: string; useCase?: UseCase },
): SeedProduct {
  return { handle, name, price, chips, image, category, ...extra }
}

const catalogSeed: SeedProduct[] = [
  row("pc-ynstore", "pc-van-phong-a", "PC YNSTORE Văn phòng A | Core i5 14400, 16GB, SSD 512GB", 10990000, ["Core i5", "16GB", "SSD 512GB"], I.desk, { compareAt: 12490000, useCase: "office", badge: "Văn phòng" }),
  row("pc-ynstore", "pc-van-phong-b", "PC YNSTORE Văn phòng B | Core i5 14600, 16GB, SSD 1TB", 13490000, ["Core i5", "16GB", "SSD 1TB"], I.kbOffice, { useCase: "office" }),
  row("pc-ynstore", "pc-van-phong-c", "PC YNSTORE Văn phòng C | Ryzen 5 5600, 16GB, SSD 512GB", 9990000, ["Ryzen 5", "16GB", "SSD 512GB"], I.monitor, { compareAt: 11290000, useCase: "office" }),
  row("pc-ynstore", "pc-van-phong-d", "PC YNSTORE Văn phòng D | Core i3 14100, 16GB, SSD 512GB", 8490000, ["Core i3", "16GB", "SSD 512GB"], I.desk, { useCase: "office" }),
  row("pc-ynstore", "pc-do-hoa-b", "PC YNSTORE Đồ họa B | Core i7 14700F, RTX 5070, 32GB", 42990000, ["Core i7", "RTX 5070", "32GB"], I.pcA, { compareAt: 45990000, useCase: "creator", badge: "Đồ họa" }),
  row("pc-ynstore", "pc-do-hoa-c", "PC YNSTORE Đồ họa C | Ryzen 7 9700X, RTX 5060 Ti, 32GB", 36990000, ["Ryzen 7", "32GB", "SSD 1TB"], I.pcC, { useCase: "creator" }),
  row("pc-ynstore", "pc-hunt-a", "PC YNSTORE Hunt A | Ryzen 5 7500F, RTX 3050, 16GB", 16490000, ["Ryzen 5", "RTX 3050", "16GB"], I.pcB, { compareAt: 17990000, useCase: "gaming", badge: "-8%" }),
  row("pc-ynstore", "pc-hunt-b", "PC YNSTORE Hunt B | Ryzen 5 7600, RTX 5060, 16GB", 21490000, ["Ryzen 5", "RTX 5060", "16GB"], I.setup, { useCase: "gaming", badge: "Mới" }),
  row("pc-ynstore", "pc-hunt-c", "PC YNSTORE Hunt C | Core i5 14400F, RTX 4060, 16GB", 19990000, ["Core i5", "RTX 4060", "16GB"], I.case, { useCase: "gaming" }),
  row("pc-ynstore", "pc-hunt-d", "PC YNSTORE Hunt D | Ryzen 7 7700, RTX 5070, 32GB", 32990000, ["Ryzen 7", "RTX 5070", "32GB"], I.rgb, { compareAt: 34990000, useCase: "gaming" }),
  row("pc-ynstore", "pc-hunt-e", "PC YNSTORE Hunt E | Ryzen 5 7500F, RX 7600, 16GB", 18490000, ["Ryzen 5", "RX 7600", "16GB"], I.pcC, { useCase: "gaming" }),
  row("pc-ynstore", "pc-hunt-f", "PC YNSTORE Hunt F | Core i7 14700F, RTX 5070 Ti, 32GB", 45990000, ["Core i7", "32GB", "SSD 1TB"], I.pcA, { useCase: "gaming", badge: "Cao cấp" }),
  row("pc-ynstore", "pc-hunt-g", "PC YNSTORE Hunt G | Ryzen 7 7800X3D, RTX 5070, 32GB", 41990000, ["7800X3D", "RTX 5070", "32GB"], I.setup, { useCase: "gaming" }),
  row("pc-ynstore", "pc-hunt-h", "PC YNSTORE Hunt H | Core i5 14600KF, RTX 5060 Ti, 32GB", 27990000, ["Core i5", "16GB", "SSD 1TB"], I.pcB, { useCase: "gaming" }),

  row("vga-nvidia", "vga-rtx-5050", "VGA ASUS Dual GeForce RTX 5050 8GB", 7490000, ["8GB", "GDDR6", "Dual fan"], I.gpu, { badge: "Mới" }),
  row("vga-nvidia", "vga-rtx-5060", "VGA ASUS Dual GeForce RTX 5060 8GB", 9990000, ["8GB", "GDDR7", "Dual fan"], I.gpu, { compareAt: 10990000, badge: "-9%" }),
  row("vga-nvidia", "vga-rtx-5060-ti", "VGA MSI Ventus GeForce RTX 5060 Ti 16GB", 14990000, ["16GB", "GDDR7", "3 fan"], I.cooler),
  row("vga-nvidia", "vga-rtx-5070", "VGA Gigabyte Windforce RTX 5070 12GB", 18990000, ["12GB", "GDDR7", "3 fan"], I.gpu),
  row("vga-nvidia", "vga-rtx-5070-ti", "VGA ASUS TUF GeForce RTX 5070 Ti 16GB", 24990000, ["16GB", "GDDR7", "TUF"], I.pcC),
  row("vga-nvidia", "vga-rtx-5080", "VGA MSI Gaming Trio RTX 5080 16GB", 34990000, ["16GB", "GDDR7", "Trio"], I.gpu, { badge: "Cao cấp" }),
  row("vga-nvidia", "vga-rtx-4060", "VGA Galax GeForce RTX 4060 8GB", 7990000, ["8GB", "GDDR6", "2 fan"], I.cooler),
  row("vga-nvidia", "vga-rtx-4070", "VGA Colorful iGame RTX 4070 12GB", 15990000, ["12GB", "GDDR6X", "3 fan"], I.gpu),

  row("vga-amd", "vga-rx-7600", "VGA ASRock Radeon RX 7600 8GB", 6990000, ["8GB", "GDDR6", "2 fan"], I.pcC, { compareAt: 7590000 }),
  row("vga-amd", "vga-rx-7700", "VGA Sapphire Pulse RX 7700 XT 12GB", 11990000, ["12GB", "GDDR6", "2 fan"], I.pcC),
  row("vga-amd", "vga-rx-7800", "VGA PowerColor Hellhound RX 7800 XT 16GB", 14990000, ["16GB", "GDDR6", "3 fan"], I.gpu),
  row("vga-amd", "vga-rx-7900", "VGA Sapphire Nitro+ RX 7900 GRE 16GB", 17990000, ["16GB", "GDDR6", "3 fan"], I.pcC, { badge: "Mới" }),
  row("vga-amd", "vga-rx-9060", "VGA ASRock Radeon RX 9060 XT 16GB", 12990000, ["16GB", "RDNA", "2 fan"], I.gpu),
  row("vga-amd", "vga-rx-9070", "VGA Sapphire Pulse RX 9070 16GB", 19990000, ["16GB", "RDNA", "3 fan"], I.cooler),

  row("cpu-intel", "cpu-i3-14100", "CPU Intel Core i3 14100 | 4 nhân, LGA 1700", 3290000, ["LGA1700", "4 nhân", "Tray"], I.intel),
  row("cpu-intel", "cpu-i5-14400f", "CPU Intel Core i5 14400F | 10 nhân 16 luồng, LGA 1700", 4290000, ["LGA1700", "10 nhân", "Tray"], I.intel, { compareAt: 4690000, badge: "Bán chạy" }),
  row("cpu-intel", "cpu-i5-14600kf", "CPU Intel Core i5 14600KF | 14 nhân, LGA 1700", 6490000, ["LGA1700", "14 nhân", "Box"], I.intel),
  row("cpu-intel", "cpu-i7-14700f", "CPU Intel Core i7 14700F | 20 nhân, LGA 1700", 8990000, ["LGA1700", "20 nhân", "Tray"], I.intel),
  row("cpu-intel", "cpu-ultra-5", "CPU Intel Core Ultra 5 245K | Arrow Lake", 8490000, ["LGA1851", "14 nhân", "Box"], I.board, { badge: "Mới" }),
  row("cpu-intel", "cpu-ultra-7", "CPU Intel Core Ultra 7 265K | Arrow Lake", 11990000, ["LGA1851", "20 nhân", "Box"], I.intel),

  row("cpu-amd", "cpu-r5-5600", "CPU AMD Ryzen 5 5600 | 6 nhân 12 luồng, AM4", 2890000, ["AM4", "6 nhân", "DDR4"], I.ryzen),
  row("cpu-amd", "cpu-r5-7500f", "CPU AMD Ryzen 5 7500F | 6 nhân 12 luồng, AM5", 3990000, ["AM5", "6 nhân", "DDR5"], I.ryzen, { compareAt: 4290000 }),
  row("cpu-amd", "cpu-r5-7600", "CPU AMD Ryzen 5 7600 | 6 nhân, AM5", 4690000, ["AM5", "6 nhân", "Box"], I.ryzen),
  row("cpu-amd", "cpu-r7-7700", "CPU AMD Ryzen 7 7700 | 8 nhân, AM5", 7490000, ["AM5", "8 nhân", "Box"], I.ryzen),
  row("cpu-amd", "cpu-r7-7800x3d", "CPU AMD Ryzen 7 7800X3D | 8 nhân, AM5", 10990000, ["AM5", "3D V-Cache", "Box"], I.ryzen, { badge: "Gaming" }),
  row("cpu-amd", "cpu-r7-9700x", "CPU AMD Ryzen 7 9700X | 8 nhân, AM5", 8990000, ["AM5", "8 nhân", "Zen 5"], I.board),

  row("mainboard-intel", "main-b760m", "Mainboard ASUS B760M DDR5", 3290000, ["LGA1700", "DDR5", "mATX"], I.board),
  row("mainboard-intel", "main-b760-atx", "Mainboard MSI B760 Gaming DDR5", 3990000, ["LGA1700", "DDR5", "ATX"], I.old),
  row("mainboard-intel", "main-z790", "Mainboard Gigabyte Z790 Aorus Elite", 6490000, ["LGA1700", "DDR5", "ATX"], I.board, { badge: "Mới" }),
  row("mainboard-intel", "main-b860m", "Mainboard ASUS B860M DDR5", 4290000, ["LGA1851", "DDR5", "mATX"], I.intel),

  row("mainboard-amd", "main-b650m", "Mainboard ASUS B650M DDR5", 3490000, ["AM5", "DDR5", "mATX"], I.ryzen),
  row("mainboard-amd", "main-b650-atx", "Mainboard MSI B650 Tomahawk", 4990000, ["AM5", "DDR5", "ATX"], I.board),
  row("mainboard-amd", "main-x670e", "Mainboard Gigabyte X670E Aorus", 7990000, ["AM5", "DDR5", "ATX"], I.board),
  row("mainboard-amd", "main-a620m", "Mainboard ASRock A620M DDR5", 2290000, ["AM5", "DDR5", "mATX"], I.old),

  row("ram", "ram-ddr4-16", "RAM DDR4 16GB 3200MHz", 790000, ["DDR4", "16GB", "3200"], I.ram),
  row("ram", "ram-ddr4-32", "RAM DDR4 32GB (2x16) 3600MHz", 1590000, ["DDR4", "32GB", "3600"], I.old),
  row("ram", "ram-ddr5-16", "RAM DDR5 16GB 6000MHz", 1390000, ["DDR5", "16GB", "6000"], I.ram, { compareAt: 1590000, badge: "-12%" }),
  row("ram", "ram-ddr5-32", "RAM DDR5 32GB (2x16) 6000MHz", 2490000, ["DDR5", "32GB", "6000"], I.pcA),
  row("ram", "ram-ddr5-32-6400", "RAM DDR5 32GB (2x16) 6400MHz", 2890000, ["DDR5", "32GB", "6400"], I.ram),
  row("ram", "ram-ddr5-64", "RAM DDR5 64GB (2x32) 6000MHz", 4990000, ["DDR5", "64GB", "6000"], I.board, { badge: "Đồ họa" }),
  row("ram", "ram-ddr5-white", "RAM DDR5 32GB tản trắng 6000MHz", 2790000, ["DDR5", "32GB", "Trắng"], I.rgb),
  row("ram", "ram-ddr5-low", "RAM DDR5 16GB 5600MHz", 1190000, ["DDR5", "16GB", "5600"], I.ram),

  row("ssd", "ssd-256", "SSD NVMe 256GB PCIe Gen3", 690000, ["256GB", "NVMe", "Gen3"], I.board),
  row("ssd", "ssd-512", "SSD NVMe 512GB PCIe Gen4", 1090000, ["512GB", "NVMe", "Gen4"], I.board),
  row("ssd", "ssd-1tb", "SSD NVMe 1TB PCIe Gen4", 1790000, ["1TB", "NVMe", "Gen4"], I.board, { compareAt: 1990000, badge: "Bán chạy" }),
  row("ssd", "ssd-2tb", "SSD NVMe 2TB PCIe Gen4", 3290000, ["2TB", "NVMe", "Gen4"], I.old),
  row("ssd", "ssd-1tb-gen3", "SSD SATA 1TB 2.5 inch", 1590000, ["1TB", "SATA", "2.5 inch"], I.board),
  row("ssd", "ssd-4tb", "SSD NVMe 4TB PCIe Gen4", 6990000, ["4TB", "NVMe", "Gen4"], I.ram, { badge: "Mới" }),

  row("hdd", "hdd-1tb", "HDD 1TB 7200rpm", 1090000, ["1TB", "3.5 inch", "7200rpm"], I.old),
  row("hdd", "hdd-2tb", "HDD 2TB 7200rpm", 1490000, ["2TB", "3.5 inch", "7200rpm"], I.old),
  row("hdd", "hdd-4tb", "HDD 4TB 5400rpm", 2490000, ["4TB", "3.5 inch", "5400rpm"], I.board),
  row("hdd", "hdd-8tb", "HDD 8TB NAS", 4990000, ["8TB", "NAS", "256MB"], I.old, { badge: "Lưu trữ" }),

  row("pc-case", "case-matx", "Case mATX kính cường lực", 890000, ["mATX", "Kính", "2 fan"], I.case),
  row("pc-case", "case-atx-air", "Case ATX kèm 4 quạt", 1290000, ["ATX", "4 fan"], I.case, { compareAt: 1490000 }),
  row("pc-case", "case-atx-white", "Case ATX trắng kính", 1590000, ["ATX", "Trắng", "3 fan"], I.pcB),
  row("pc-case", "case-mid", "Case mid-tower lưới hút gió", 1190000, ["ATX", "Mesh", "3 fan"], I.case),
  row("pc-case", "case-compact", "Case ITX kèm riser", 1890000, ["ITX", "Riser", "2 fan"], I.pcC),
  row("pc-case", "case-full", "Case full tower 8 quạt", 2490000, ["E-ATX", "8 fan"], I.rgb, { badge: "Mới" }),

  row("cooling", "tan-khi", "Tản nhiệt khí tháp đơn", 490000, ["Khí", "120mm"], I.cooler),
  row("cooling", "tan-khi-doi", "Tản nhiệt khí tháp đôi", 890000, ["Khí", "2 tháp"], I.cooler),
  row("cooling", "tan-aio-240", "Tản nhiệt nước AIO 240mm", 1590000, ["AIO", "240mm"], I.pcA, { compareAt: 1790000 }),
  row("cooling", "tan-aio-360", "Tản nhiệt nước AIO 360mm", 2290000, ["AIO", "360mm"], I.rgb),
  row("cooling", "tan-aio-white", "Tản nhiệt nước AIO 240mm trắng", 1790000, ["AIO", "Trắng"], I.pcC),
  row("cooling", "tan-low", "Tản khí low-profile", 390000, ["Khí", "ITX"], I.intel),

  row("psu", "psu-550", "Nguồn 550W 80 Plus Bronze", 990000, ["550W", "Bronze"], I.cooler),
  row("psu", "psu-650", "Nguồn 650W 80 Plus Bronze", 1290000, ["650W", "Bronze"], I.case),
  row("psu", "psu-750", "Nguồn 750W 80 Plus Bronze", 1690000, ["750W", "Bronze"], I.cooler, { badge: "Bán chạy" }),
  row("psu", "psu-750g", "Nguồn 750W 80 Plus Gold", 2190000, ["750W", "Gold"], I.rgb),
  row("psu", "psu-850", "Nguồn 850W 80 Plus Gold", 2690000, ["850W", "Gold", "Full modular"], I.pcA),
  row("psu", "psu-1000", "Nguồn 1000W 80 Plus Gold", 3490000, ["1000W", "Gold"], I.case),

  row("case-fan", "fan-120", "Quạt case 120mm", 159000, ["120mm"], I.case),
  row("case-fan", "fan-120-rgb", "Bộ 3 quạt 120mm RGB", 490000, ["120mm", "RGB", "3 fan"], I.pcA),
  row("case-fan", "fan-140", "Quạt case 140mm", 219000, ["140mm"], I.case),
  row("case-fan", "fan-reverse", "Quạt đảo chiều 120mm", 249000, ["120mm", "Reverse"], I.rgb, { badge: "Mới" }),

  row("monitor", "man-24-100", "Màn hình 24 inch IPS 100Hz", 2490000, ["24 inch", "IPS", "100Hz"], I.monitor),
  row("monitor", "man-24-180", "Màn hình 24 inch IPS 180Hz", 3290000, ["24 inch", "IPS", "180Hz"], I.setup, { compareAt: 3590000, badge: "-8%" }),
  row("monitor", "man-27-180", "Màn hình 27 inch IPS 180Hz", 4290000, ["27 inch", "IPS", "180Hz"], I.setup),
  row("monitor", "man-27-2k", "Màn hình 27 inch 2K 180Hz", 5990000, ["27 inch", "2K", "180Hz"], I.pcB),
  row("monitor", "man-32-4k", "Màn hình 32 inch 4K IPS", 8990000, ["32 inch", "4K", "IPS"], I.desk, { badge: "Đồ họa" }),
  row("monitor", "man-34-uw", "Màn hình 34 inch cong ultrawide", 10990000, ["34 inch", "Ultrawide", "144Hz"], I.setup),
  row("monitor", "man-25-240", "Màn hình 25 inch 240Hz", 4990000, ["25 inch", "240Hz", "IPS"], I.monitor),
  row("monitor", "man-27-van-phong", "Màn hình 27 inch văn phòng 75Hz", 2990000, ["27 inch", "IPS", "75Hz"], I.desk),

  row("arm-monitor-stand", "gia-do-don", "Giá đỡ màn hình kẹp bàn", 450000, ["17-32 inch", "Kẹp bàn"], I.setup),
  row("arm-monitor-stand", "gia-do-doi", "Giá đỡ đôi hai màn hình", 890000, ["2 màn", "Kẹp bàn"], I.desk),
  row("arm-monitor-stand", "gia-do-gas", "Giá đỡ khí nén 17-34 inch", 690000, ["Khí nén", "17-34 inch"], I.monitor),
  row("arm-monitor-stand", "gia-treo", "Giá treo tường màn hình", 390000, ["Treo tường", "VESA"], I.setup),

  row("mouse", "chuot-vp", "Chuột văn phòng không dây", 290000, ["Wireless", "Văn phòng"], I.mouse),
  row("mouse", "chuot-khong-day", "Chuột không dây 2.4G", 490000, ["Wireless", "1600 DPI"], I.mouse),
  row("mouse", "chuot-gaming", "Chuột gaming có dây 6 nút", 590000, ["Gaming", "12000 DPI"], I.pcB, { badge: "Mới" }),
  row("mouse", "chuot-sieu-nhe", "Chuột gaming siêu nhẹ 59g", 1290000, ["59g", "Wireless"], I.setup),
  row("mouse", "chuot-bt", "Chuột Bluetooth đa thiết bị", 450000, ["Bluetooth", "Silent"], I.kbOffice),
  row("mouse", "chuot-pad", "Chuột + lót cỡ lớn", 690000, ["Kèm lót", "Wireless"], I.mouse),

  row("keyboard", "ban-phim-co", "Bàn phím cơ 75%", 890000, ["Cơ", "75%"], I.kb, { compareAt: 990000 }),
  row("keyboard", "ban-phim-tkl", "Bàn phím cơ TKL", 1190000, ["Cơ", "TKL", "Hotswap"], I.kb),
  row("keyboard", "ban-phim-full", "Bàn phím cơ full size", 1390000, ["Cơ", "Full size"], I.pcB),
  row("keyboard", "ban-phim-vp", "Bàn phím văn phòng low-profile", 690000, ["Low-profile", "Wireless"], I.kbOffice),
  row("keyboard", "ban-phim-bt", "Bàn phím Bluetooth 3 thiết bị", 990000, ["Bluetooth", "75%"], I.kb),
  row("keyboard", "ban-phim-rapid", "Bàn phím cơ Rapid Trigger", 2490000, ["Rapid Trigger", "TKL"], I.kb, { badge: "Mới" }),

  row("headset", "tai-nghe", "Tai nghe có mic", 690000, ["Có mic", "3.5mm"], I.headsetB),
  row("headset", "tai-nghe-usb", "Tai nghe USB 7.1", 890000, ["USB", "7.1"], I.headset),
  row("headset", "tai-nghe-wireless", "Tai nghe không dây độ trễ thấp", 1590000, ["Wireless", "2.4G"], I.pcB, { compareAt: 1790000 }),
  row("headset", "tai-nghe-studio", "Tai nghe chụp tai đóng", 1290000, ["Đóng", "Có mic"], I.headset),

  row("speaker", "loa-2-0", "Loa vi tính 2.0", null, ["2.0"], I.speaker, { badge: "Liên hệ" }),
  row("speaker", "loa-bluetooth", "Loa Bluetooth để bàn", 890000, ["Bluetooth", "2.0"], I.speaker),
  row("speaker", "loa-gaming", "Loa gaming RGB", 1290000, ["RGB", "2.0"], I.desk),
  row("speaker", "loa-soundbar", "Loa soundbar máy tính", 1590000, ["Soundbar", "USB"], I.speaker),
]

const imagePools: Record<string, string[]> = {
  "vga-nvidia": [I.gpu, I.cooler, I.pcC, I.pcA],
  "vga-amd": [I.pcC, I.gpu, I.cooler, I.rgb],
  "cpu-intel": [I.intel, I.board, I.old],
  "cpu-amd": [I.ryzen, I.board, I.intel],
  "mainboard-intel": [I.board, I.old, I.intel],
  "mainboard-amd": [I.ryzen, I.board, I.old],
  ram: [I.ram, I.old, I.pcA, I.board],
  ssd: [I.board, I.old, I.ram],
  hdd: [I.old, I.board, I.ram],
  "pc-case": [I.case, I.pcB, I.rgb, I.pcA],
  cooling: [I.cooler, I.pcA, I.pcC, I.rgb],
  psu: [I.cooler, I.case, I.rgb],
  "case-fan": [I.pcA, I.case, I.rgb, I.cooler],
  monitor: [I.setup, I.monitor, I.desk, I.pcB],
  "arm-monitor-stand": [I.setup, I.desk, I.monitor],
  mouse: [I.mouse, I.pcB, I.kbOffice],
  keyboard: [I.kb, I.kbOffice, I.pcB],
  headset: [I.headset, I.headsetB, I.pcB],
  speaker: [I.speaker, I.desk, I.pcB],
}

function imagePool(product: Pick<SampleProduct, "category" | "useCase">) {
  if (product.useCase === "office") return [I.desk, I.setup, I.pcB, I.monitor]
  if (product.useCase === "creator") return [I.pcA, I.pcC, I.rgb, I.setup]
  if (product.useCase === "gaming") return [I.pcB, I.setup, I.case, I.pcA, I.rgb, I.pcC]
  return imagePools[product.category] ?? []
}

export function galleryFor(product: SampleProduct) {
  if (product.images && product.images.length > 0) {
    return [...new Set([product.image, ...product.images])].slice(0, 6)
  }
  return [...new Set([product.image, ...imagePool(product)])].slice(0, 4)
}

function varyImages(products: SeedProduct[]) {
  const count: Record<string, number> = {}
  return products.map((product) => {
    const pool = imagePool(product)
    if (pool.length === 0) return product
    const key = `${product.category}:${product.useCase ?? "all"}`
    const index = count[key] ?? 0
    count[key] = index + 1
    return { ...product, image: pool[index % pool.length] }
  })
}

function applyOps(products: SeedProduct[]): SampleProduct[] {
  const ops = opsFile as CatalogOpsFile
  const items = ops.items ?? {}
  const seeded = products.map((product) => withOverride(product, items[product.handle]))
  const known = new Set(seeded.map((product) => product.handle))
  const created = (ops.created ?? []).flatMap((item) => {
    if (!item?.handle || known.has(item.handle)) return []
    return [fromCreated(item)]
  })
  return [...seeded, ...created]
}

function withOverride(product: SeedProduct, extra: CatalogOpsFile["items"][string] | undefined): SampleProduct {
  const images = extra?.images?.filter(Boolean)
  return {
    ...product,
    name: extra?.name?.trim() || product.name,
    price: extra && "price" in extra ? extra.price ?? null : product.price,
    compareAt: extra && "compareAt" in extra ? extra.compareAt ?? undefined : product.compareAt,
    category: extra?.category || product.category,
    chips: extra?.chips ?? product.chips,
    image: extra?.image || images?.[0] || product.image,
    images,
    hidden: extra?.hidden === true,
    stock: typeof extra?.stock === "number" ? extra.stock : defaultStock(product.handle),
  }
}

function fromCreated(item: CreatedProduct): SampleProduct {
  const images = item.images?.filter(Boolean)
  return {
    handle: item.handle,
    name: item.name,
    price: item.price,
    compareAt: item.compareAt ?? undefined,
    category: item.category,
    chips: item.chips ?? [],
    image: item.image || images?.[0] || "/media/ram.jpg",
    images,
    badge: undefined,
    stock: item.stock,
    hidden: item.hidden === true,
    custom: true,
  }
}

export const seedHandles = varyImages(catalogSeed).map((product) => product.handle)
export const catalogProducts = applyOps(varyImages(catalogSeed))
export const sampleProducts = catalogProducts.filter((product) => !product.hidden)

export const heroSlides = [
  {
    image: I.setup,
    kicker: "PC lắp sẵn",
    title: "Máy chiến, cấu hình ghi rõ từng món",
    text: "Gaming, văn phòng và đồ họa. Nhân viên gọi xác nhận trước khi giao.",
    href: "/categories/pc-ynstore",
    cta: "Xem PC YNStore",
  },
  {
    image: I.pcB,
    kicker: "Tự dựng máy",
    title: "Chọn linh kiện theo từng vị trí",
    text: "CPU, main, RAM, VGA và phần còn lại. Trang dựng máy báo socket, RAM và nguồn trước khi cho vào giỏ.",
    href: "/pc-builder",
    cta: "Mở trình dựng PC",
  },
  {
    image: I.gpu,
    kicker: "Linh kiện",
    title: "VGA, CPU và màn hình đang có hàng mẫu",
    text: "Giá niêm yết trên từng sản phẩm. Hết hàng thì nút mua tắt.",
    href: "/categories/vga-card-do-hoa",
    cta: "Xem card đồ họa",
  },
] as const

export const highlightCategories: { label: string; href: string; image: string }[] = [
  { label: "PC YNStore", href: "/categories/pc-ynstore", image: I.pcB },
  { label: "Card đồ họa", href: "/categories/vga-card-do-hoa", image: I.gpu },
  { label: "Màn hình", href: "/categories/monitor", image: I.setup },
  { label: "CPU", href: "/categories/cpu", image: I.ryzen },
  { label: "Mainboard", href: "/categories/mainboard", image: I.board },
  { label: "RAM", href: "/categories/ram", image: I.ram },
  { label: "SSD", href: "/categories/ssd", image: I.board },
  { label: "PC Case", href: "/categories/pc-case", image: I.case },
  { label: "Bàn phím", href: "/categories/keyboard", image: I.kb },
  { label: "Tai nghe", href: "/categories/headset", image: I.headset },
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
      { label: "PC Gaming", href: "/danh-muc/pc-gaming", category: "pc-ynstore", useCase: "gaming" },
      { label: "Văn phòng", href: "/danh-muc/pc-van-phong", category: "pc-ynstore", useCase: "office" },
      { label: "Đồ họa", href: "/danh-muc/pc-do-hoa", category: "pc-ynstore", useCase: "creator" },
    ],
  },
  {
    title: "Linh kiện",
    tabs: [
      { label: "VGA NVIDIA", href: "/categories/vga-nvidia", category: "vga-nvidia" },
      { label: "VGA AMD", href: "/categories/vga-amd", category: "vga-amd" },
      { label: "CPU Intel", href: "/categories/cpu-intel", category: "cpu-intel" },
      { label: "CPU AMD", href: "/categories/cpu-amd", category: "cpu-amd" },
      { label: "Main Intel", href: "/categories/mainboard-intel", category: "mainboard-intel" },
      { label: "Main AMD", href: "/categories/mainboard-amd", category: "mainboard-amd" },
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
      { label: "Giá đỡ", href: "/categories/arm-monitor-stand", category: "arm-monitor-stand" },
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

export const builderSlots: { name: string; href: string; image: string }[] = [
  { name: "CPU", href: "/categories/cpu", image: I.ryzen },
  { name: "Mainboard", href: "/categories/mainboard", image: I.board },
  { name: "RAM", href: "/categories/ram", image: I.ram },
  { name: "Card màn hình", href: "/categories/vga-card-do-hoa", image: I.gpu },
  { name: "Ổ cứng SSD", href: "/categories/ssd", image: I.board },
  { name: "Ổ cứng HDD", href: "/categories/hdd", image: I.old },
  { name: "Nguồn", href: "/categories/psu", image: I.cooler },
  { name: "Case", href: "/categories/pc-case", image: I.case },
  { name: "Quạt case", href: "/categories/case-fan", image: I.pcA },
  { name: "Tản nhiệt", href: "/categories/cooling", image: I.cooler },
  { name: "Màn hình", href: "/categories/monitor", image: I.setup },
  { name: "Bàn phím", href: "/categories/keyboard", image: I.kb },
  { name: "Chuột", href: "/categories/mouse", image: I.mouse },
]

export const cmsPages: Record<string, { title: string; body: string }> = {
  "chinh-sach-bao-hanh-doi-tra": {
    title: "Chính sách đổi trả và bảo hành",
    body: "PC lắp tại YN Store được bảo hành phần lắp ráp 12 tháng. Linh kiện bảo hành theo hãng, thời hạn ghi trên từng sản phẩm. Trong giờ đầu sau khi nhận máy, cửa hàng kiểm tra lỗi xuất xưởng.\n\nĐổi hàng khi sản phẩm lỗi do nhà sản xuất và còn đủ phụ kiện, hóa đơn. Không đổi vì đổi ý sau khi đã kích hoạt bản quyền phần mềm hoặc đã qua sử dụng. Mang máy tới 280/47/8 Bùi Hữu Nghĩa, P. Gia Định, hoặc gọi 0901 437 001 trước khi gửi.",
  },
  "huong-dan-dat-hang": {
    title: "Hướng dẫn đặt hàng",
    body: "Thêm hàng vào giỏ, điền thông tin người đặt và cách nhận hàng, xem lại ở bước xác nhận rồi bấm Đặt hàng. Tiền mặt trả khi nhận. Chuyển khoản trong 24 giờ, quá hạn cửa hàng chưa nhận được tiền thì đơn tự đóng. Giữ mã đơn và số điện thoại để theo dõi.",
  },
  "chinh-sach-van-chuyen": {
    title: "Chính sách vận chuyển",
    body: "Nhận tại cửa hàng không tính phí. Giao tiêu chuẩn nội thành TP. Hồ Chí Minh 30.000đ, các tỉnh thành khác trong danh sách 50.000đ. Phí hiện sau khi có địa chỉ.",
  },
  "chinh-sach-thanh-toan": {
    title: "Chính sách thanh toán",
    body: "Tiền mặt trả khi nhận hàng hoặc khi đến cửa hàng. Chuyển khoản trong 24 giờ kể từ lúc đặt. Quá hạn cửa hàng chưa nhận được tiền thì đơn tự đóng. Hết hàng thì đơn không được tạo.",
  },
  "gioi-thieu": {
    title: "Giới thiệu",
    body: "YN Store bán PC lắp sẵn, linh kiện và phụ kiện tại 280/47/8 Bùi Hữu Nghĩa, P. Gia Định, TP. Hồ Chí Minh. Cửa hàng mở 8:30–19:30, trừ ngày lễ.\n\nKhách xem hàng, tự dựng cấu hình PC, rồi đặt trên web. Nhân viên gọi xác nhận trước khi giao. Điện thoại 0901 437 001. Email support@ynstore.vn.",
  },
  "thong-tin-lien-he": {
    title: "Liên hệ",
    body: "Điện thoại 0901 437 001. Email support@ynstore.vn.\n\nĐịa chỉ: 280/47/8 Bùi Hữu Nghĩa, P. Gia Định, TP. Hồ Chí Minh. Mở cửa 8:30–19:30, trừ ngày lễ. Có thể nhắn Zalo hoặc Messenger từ nút Chat trên web.",
  },
  "dieu-khoan-dich-vu": {
    title: "Điều khoản dịch vụ",
    body: "Giá trên web là giá niêm yết tại thời điểm xem. Đơn chỉ được tạo khi khách bấm Đặt hàng ở bước xác nhận và cửa hàng còn đủ hàng.\n\nKhách chịu trách nhiệm với thông tin giao nhận đã nhập. Cửa hàng có thể gọi để xác nhận trước khi giao. Tiếp tục dùng web là đồng ý với các trang chính sách ở chân trang.",
  },
  "chinh-sach-bao-mat": {
    title: "Chính sách bảo mật",
    body: "Họ tên, số điện thoại, email và địa chỉ chỉ dùng để giao hàng, xác nhận đơn và chăm sóc sau bán. Cửa hàng không bán dữ liệu này.\n\nPhiên đăng nhập nằm trong cookie của trình duyệt. Đăng xuất là xóa phiên đó. Mật khẩu được lưu dưới dạng băm, không lưu mật khẩu gốc.",
  },
}
