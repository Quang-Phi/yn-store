import type { SampleProduct } from "@/data/catalog"
import { stockLabel } from "@/lib/stock"

export type Fact = { label: string; value: string }

export type ProductFacts = {
  sku: string
  brand: string
  warranty: string
  availability: string
  summary: string
  highlights: Fact[]
  specs: Fact[]
  promises: string[]
  story: { title: string; body: string }[]
}

export const defaultPromises = [
  "Bảo hành tại cửa hàng theo thời hạn của mã hàng",
  "Giao và kiểm tra máy trước khi nhận",
  "Lắp ráp, cài đặt khi mua PC hoặc linh kiện kèm máy",
]

const brands = [
  "ASUS",
  "MSI",
  "Gigabyte",
  "Galax",
  "Colorful",
  "ASRock",
  "Sapphire",
  "PowerColor",
  "Intel",
  "AMD",
]

export function productFacts(product: SampleProduct): ProductFacts {
  const inferredBrand = brands.find((item) => product.name.toLowerCase().includes(item.toLowerCase())) ?? "YN Store"
  const saved = product.details?.specs?.filter((item) => item.label.trim() && item.value.trim()) ?? []
  const listed = saved.length > 0 ? saved.map((item) => ({ label: item.label, value: item.value })) : specsFor(product)
  const highlights = highlightsFor(product.chips, listed)
  const brand = product.details?.brand?.trim() || inferredBrand
  const warranty = product.details?.warranty?.trim() || (product.category === "pc-ynstore" ? "12 tháng phần lắp ráp, linh kiện theo hãng" : "36 tháng")
  const sku = product.details?.sku?.trim() || `YN-${product.handle.toUpperCase()}`
  const specs = uniqueFacts([
    ...highlights,
    ...listed.filter((item) => !highlights.includes(item)),
    ...extraSheet(product, listed),
    { label: "Hãng", value: brand },
    { label: "Mã hàng", value: sku },
    { label: "Bảo hành", value: warranty },
    { label: "Tình trạng", value: product.condition?.trim() || "Mới" },
  ])
  const summary = product.details?.summary?.trim() || summaryFor(specs)
  const promises = product.details?.promises?.filter(Boolean) ?? []
  const story = product.details?.story?.filter((item) => item.title.trim() && item.body.trim()) ?? []
  const facts = {
    sku,
    brand,
    warranty,
    availability: product.price == null ? "Liên hệ để chốt hàng" : stockLabel(product),
    summary,
    highlights,
    specs,
    promises: promises.length > 0 ? promises : defaultPromises,
    story: [] as { title: string; body: string }[],
  }
  facts.story = story.length > 0 ? story : defaultStory(product, facts)
  return facts
}

export function defaultStory(product: { name: string }, facts: Pick<ProductFacts, "summary" | "brand" | "sku" | "highlights" | "warranty" | "availability">) {
  return [
    {
      title: `Giới thiệu ${product.name}`,
      body: `${product.name} đang được YN Store niêm yết để xem cấu hình trước khi chốt. ${facts.summary} Hãng ghi trên trang là ${facts.brand}, mã hàng ${facts.sku}.`,
    },
    {
      title: "Điểm cần xem trước khi mua",
      body: facts.highlights.length > 0 ? `${facts.highlights.map((fact) => `${fact.label}: ${fact.value}`).join(". ")}.` : "Các thông số chi tiết nằm ở bảng bên dưới.",
    },
    {
      title: "Bảo hành và nhận hàng",
      body: `Thời hạn ghi với mã này là ${facts.warranty}. Tình trạng niêm yết: ${facts.availability}. Cửa hàng giao trong nội thành và kiểm tra cùng khách trước khi nhận. Đổi trả theo chính sách đang đăng trên trang.`,
    },
  ]
}

function highlightsFor(chips: string[], specs: Fact[]) {
  if (chips.length === 0 || specs.length === 0) return specs.slice(0, 4)
  const used = new Set<number>()
  const picked: Fact[] = []
  for (const chip of chips.slice(0, 3)) {
    let index = specs.findIndex((fact, item) => !used.has(item) && fact.value === chip)
    if (index < 0) {
      const needle = chip.toLowerCase()
      index = specs.findIndex((fact, item) => {
        if (used.has(item)) return false
        const value = fact.value.toLowerCase()
        return value.includes(needle) || needle.includes(value)
      })
    }
    if (index < 0) continue
    used.add(index)
    picked.push(specs[index])
  }
  return picked.length > 0 ? picked : specs.slice(0, 4)
}

function uniqueFacts(rows: Fact[]) {
  const seen = new Set<string>()
  return rows.filter((row) => {
    const key = row.label.trim().toLowerCase()
    const value = row.value.trim()
    if (!key || !value || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function summaryFor(specs: Fact[]) {
  const lead = specs
    .slice(0, 3)
    .map((fact) => fact.value)
    .join(" · ")
  return `${lead}. Bảng dưới liệt kê thông số đúng với loại hàng này.`
}

function extraSheet(product: SampleProduct, listed: Fact[]): Fact[] {
  const text = `${product.name} ${product.chips.join(" ")}`
  const value = (label: string) => listed.find((item) => item.label === label)?.value
  const hz = numberIn(value("Tần số"))
  const curved = /cong|ultrawide/i.test(text)
  if (product.category === "monitor") {
    const panel = (value("Tấm nền") ?? "").toLowerCase()
    return compact([
      ["Góc nhìn", panel.includes("tn") ? "170° / 160°" : panel ? "178° / 178°" : undefined],
      ["Bước điểm ảnh", pixelPitch(value("Kích thước"), value("Độ phân giải"))],
      ["Adaptive Sync", hz != null && hz >= 75 ? "Có" : undefined],
      ["Cổng hình", "HDMI, DisplayPort"],
      ["Chân đế", hz != null && hz >= 144 ? "Nghiêng và nâng" : "Nghiêng"],
      ["Treo tường", "Chuẩn VESA"],
      ["Loa", /loa/i.test(text) ? "Có" : "Không"],
      ["Lớp phủ", /oled/i.test(text) ? "Bóng" : "Chống lóa"],
      ["HDR", /hdr/i.test(text) ? "Có" : "Không"],
      ["Màu", /trắng/i.test(text) ? "Trắng" : "Đen"],
      ["Nguồn màn", "Adapter đi kèm"],
      ["Độ cong", curved ? "Cong" : "Phẳng"],
    ])
  }
  if (product.category.startsWith("vga")) {
    const chip = value("GPU") ?? ""
    const heavy = /5070|5080|7900|9070/i.test(chip)
    return compact([
      ["Nguồn phụ", chip ? (heavy ? "16 pin hoặc 2 x 8 pin" : "1 x 8 pin") : undefined],
      ["Tản quạt", /trio|3 fan/i.test(text) ? "3 quạt" : "2 quạt"],
      ["Chuẩn đồ họa", "DirectX 12"],
      ["Ray tracing", chip ? "Có" : undefined],
      ["Số màn xuất", "Tối đa 4"],
      ["Khe cắm", "PCIe x16"],
      ["Nguồn hệ thống", value("Nguồn đề nghị")],
    ])
  }
  if (product.category.startsWith("cpu")) {
    const modern = /arrow|ultra|zen 5|ryzen\s*[579]\s*9/i.test(text)
    return compact([
      ["PCIe", modern ? "5.0" : "4.0"],
      ["Ép xung", /\dK\b|X3D|\dX\b/i.test(product.name) ? "Có" : "Không"],
      ["Tản kèm", /tray/i.test(text) ? "Không, bản tray" : /box/i.test(text) ? "Theo hộp" : undefined],
      ["Nhân đồ họa", value("Nhân đồ họa") ?? (/F\b|KF\b/i.test(product.name) ? "Không" : "Có")],
    ])
  }
  if (product.category.startsWith("mainboard")) {
    const itx = /itx/i.test(text)
    return compact([
      ["Khe RAM", itx ? "2" : "4"],
      ["Khe M.2", itx ? "1 hoặc 2" : "2 hoặc 3"],
      ["Khe PCIe x16", "1"],
      ["Wi-Fi", /wifi/i.test(text) ? "Có" : "Không"],
      ["LAN", "Có dây"],
      ["Âm thanh", "Codec trên mạch"],
      ["Kích thước", value("Kích thước")],
    ])
  }
  if (product.category === "ram") {
    const ddr5 = /ddr5/i.test(text)
    return compact([
      ["Điện áp", ddr5 ? "1.1V" : "1.2V"],
      ["Hồ sơ ép", ddr5 ? "EXPO hoặc XMP" : "XMP"],
      ["Màu", /trắng/i.test(text) ? "Trắng" : "Đen"],
      ["Tản", value("Tản") ?? "Có"],
    ])
  }
  if (product.category === "ssd") {
    return compact([
      ["Giao tiếp", value("Giao tiếp")],
      ["Form", value("Form")],
      ["Chuẩn", value("Chuẩn")],
      ["Cách lắp", /sata/i.test(text) ? "Khay 2.5 inch" : "Khe M.2"],
    ])
  }
  if (product.category === "hdd") {
    return compact([
      ["Giao tiếp", "SATA"],
      ["Nguồn", "SATA power"],
      ["Mục đích", value("Mục đích")],
    ])
  }
  if (product.category === "psu") {
    return compact([
      ["Kích thước", "ATX"],
      ["PFC", "Active"],
      ["Bảo vệ", "OCP, OVP, SCP"],
      ["Quạt", "120mm hoặc 135mm"],
      ["Dây", value("Dây")],
    ])
  }
  if (product.category === "pc-case") {
    const itx = /itx/i.test(text)
    const matx = /matx/i.test(text)
    return compact([
      ["Khe mở rộng", itx ? "2" : matx ? "4" : "7"],
      ["Cổng trước", "USB và âm thanh"],
      ["Tản hỗ trợ", "Khí và AIO"],
      ["Lọc bụi", "Có"],
      ["Mặt hông", /kính/i.test(text) ? "Kính" : undefined],
    ])
  }
  if (product.category === "cooling") {
    return compact([
      ["Socket", "AM4, AM5, LGA1700, LGA1851"],
      ["Đèn", /rgb/i.test(text) ? "RGB" : "Không"],
      ["Ống dẫn", /aio/i.test(text) ? "Có" : "Không"],
      ["Quạt", value("Kích thước")],
    ])
  }
  if (product.category === "case-fan") {
    return compact([
      ["Đèn", value("Đèn")],
      ["Chiều", value("Chiều")],
      ["Cách nối", /argb|rgb/i.test(text) ? "ARGB" : "Cắm nguồn quạt"],
    ])
  }
  if (product.category === "mouse") {
    const wireless = /bluetooth|wireless|không dây|2\.4g/i.test(text)
    return compact([
      ["Số nút", /gaming/i.test(text) && !/silent/i.test(text) ? "6" : "3"],
      ["Cảm biến", "Quang học"],
      ["Đèn", /rgb/i.test(text) ? "RGB" : "Không"],
      ["Công tắc", /silent/i.test(text) ? "Êm" : "Cơ"],
      ["Chân chuột", "PTFE"],
      ["Nguồn", wireless ? "Pin" : "Cáp"],
      ["Phần mềm", /gaming/i.test(text) ? "Hãng" : "Không bắt buộc"],
    ])
  }
  if (product.category === "keyboard") {
    const layout = value("Layout") ?? ""
    const keys = /75%/.test(layout) ? "Khoảng 84" : /tkl/i.test(layout) ? "87" : /full/i.test(layout) ? "104" : undefined
    const wireless = /bluetooth|wireless|không dây|2\.4g/i.test(text)
    return compact([
      ["Số phím", keys],
      ["Đèn", /rgb/i.test(text) ? "RGB" : "Không"],
      ["Pin", wireless ? "Có" : "Không"],
      ["Cáp", wireless ? "Sạc" : "USB"],
      ["Keycap", "Theo hộp"],
      ["Phần mềm", /cơ|hotswap|rapid/i.test(text) ? "Hãng" : "Không bắt buộc"],
    ])
  }
  if (product.category === "headset") {
    return compact([
      ["Kiểu", "Chụp tai"],
      ["Tương thích", "PC"],
      ["Điều khiển", "Trên tai hoặc dây"],
      ["Micro", value("Micro") ?? "Có"],
      ["Đệm tai", value("Đệm tai")],
    ])
  }
  if (product.category === "speaker") {
    return compact([
      ["Nguồn", /usb/i.test(text) ? "USB" : "Adapter"],
      ["Đèn", value("Đèn") ?? "Không"],
      ["Dùng với", "PC"],
    ])
  }
  if (product.category === "pc-ynstore") {
    return compact([
      ["Hệ điều hành", "Cài khi khách yêu cầu"],
      ["Wi-Fi", "Theo mainboard trong bộ"],
      ["Màn hình", "Không kèm"],
      ["Bàn phím chuột", "Không kèm"],
      ["Kiểm tra", "Chạy thử trước khi giao"],
      ["Lắp ráp", "Cửa hàng lắp sẵn"],
    ])
  }
  if (product.category === "arm-monitor-stand") {
    return compact([
      ["Chuẩn VESA", "75 x 75 và 100 x 100"],
      ["Tầm màn", value("Tầm màn")],
      ["Cơ cấu", value("Cơ cấu")],
    ])
  }
  return []
}

function pixelPitch(size: string | undefined, resolution: string | undefined) {
  const inch = size ? Number(size.match(/\d+(?:[.,]\d+)?/)?.[0]?.replace(",", ".")) : NaN
  const pair = resolution?.match(/(\d{3,4})\s*x\s*(\d{3,4})/i)
  if (!pair || !Number.isFinite(inch) || inch <= 0) return undefined
  const width = Number(pair[1])
  const height = Number(pair[2])
  const mm = (inch * 25.4) / Math.hypot(width, height)
  if (!Number.isFinite(mm)) return undefined
  return `${mm.toFixed(3).replace(".", ",")} mm`
}

function numberIn(value: string | undefined) {
  const found = value?.match(/\d+/)
  return found ? Number(found[0]) : null
}

function specsFor(product: SampleProduct): Fact[] {
  const text = `${product.name} ${product.chips.join(" ")}`
  if (product.category === "pc-ynstore") return pcSpecs(product, text)
  if (product.category.startsWith("vga")) return vgaSpecs(product, text)
  if (product.category.startsWith("cpu")) return cpuSpecs(product, text)
  if (product.category.startsWith("mainboard")) return boardSpecs(product, text)
  if (product.category === "ram") return ramSpecs(product, text)
  if (product.category === "ssd") return ssdSpecs(product, text)
  if (product.category === "hdd") return hddSpecs(product, text)
  if (product.category === "monitor") return monitorSpecs(product, text)
  if (product.category === "psu") return labeled(product, [
    ["Công suất", match(text, /\d+\s*W/i)],
    ["Chuẩn", match(text, /Bronze|Gold/i) ? `80 Plus ${match(text, /Bronze|Gold/i)}` : undefined],
    ["Dây", /full modular/i.test(text) ? "Full modular" : "Dây liền"],
  ])
  if (product.category === "pc-case") return labeled(product, [
    ["Kích thước", match(text, /mATX|E-ATX|ATX|ITX/i)],
    ["Mặt trước", /mesh/i.test(text) ? "Lưới" : /kính/i.test(text) ? "Kính" : undefined],
    ["Màu", /trắng/i.test(text) ? "Trắng" : undefined],
    ["Quạt kèm", match(text, /\d+\s*fan/i)],
    ["Phụ kiện", /riser/i.test(text) ? "Kèm riser" : undefined],
  ])
  if (product.category === "cooling") return labeled(product, [
    ["Loại", /aio/i.test(text) ? "Nước AIO" : "Khí"],
    ["Kích thước", match(text, /\d+\s*mm|2 tháp|low-profile|ITX/i)],
    ["Màu", /trắng/i.test(text) ? "Trắng" : undefined],
  ])
  if (product.category === "case-fan") return labeled(product, [
    ["Kích thước", match(text, /\d+\s*mm/i)],
    ["Số lượng", /3 fan/i.test(text) ? "3" : "1"],
    ["Đèn", /rgb/i.test(text) ? "RGB" : "Không RGB"],
    ["Chiều", /reverse/i.test(text) ? "Đảo chiều" : "Thuận"],
  ])
  if (product.category === "arm-monitor-stand") return labeled(product, [
    ["Kiểu gắn", /treo tường/i.test(text) ? "Treo tường" : "Kẹp bàn"],
    ["Tầm màn", match(text, /\d+\s*-\s*\d+\s*inch|\d+\s*màn/i)],
    ["Cơ cấu", /khí nén/i.test(text) ? "Khí nén" : /vesa/i.test(text) ? "Chuẩn VESA" : undefined],
  ])
  if (product.category === "mouse") return labeled(product, [
    ["Kết nối", connection(text)],
    ["DPI", match(text, /\d+\s*DPI/i)],
    ["Trọng lượng", match(text, /\d+\s*g/i)],
    ["Dạng", /silent/i.test(text) ? "Switch êm" : /gaming/i.test(text) ? "Gaming" : "Văn phòng"],
  ])
  if (product.category === "keyboard") return labeled(product, [
    ["Layout", match(text, /75%|TKL|Full size/i)],
    ["Loại", /cơ/i.test(text) ? "Cơ" : "Văn phòng"],
    ["Kết nối", connection(text)],
    ["Switch", /hotswap/i.test(text) ? "Hotswap" : /rapid/i.test(text) ? "Rapid Trigger" : /low-profile/i.test(text) ? "Low-profile" : undefined],
  ])
  if (product.category === "headset") return labeled(product, [
    ["Kết nối", connection(text) ?? (/3\.5/i.test(text) ? "3.5mm" : /usb/i.test(text) ? "USB" : undefined)],
    ["Micro", /mic/i.test(text) ? "Có" : undefined],
    ["Âm thanh", /7\.1/i.test(text) ? "Giả lập 7.1" : undefined],
    ["Đệm tai", /đóng/i.test(text) ? "Đóng" : undefined],
  ])
  if (product.category === "speaker") return labeled(product, [
    ["Cấu hình", match(text, /2\.0|soundbar/i) ?? "Loa máy tính"],
    ["Kết nối", connection(text) ?? (/usb/i.test(text) ? "USB" : undefined)],
    ["Đèn", /rgb/i.test(text) ? "RGB" : undefined],
  ])
  return product.chips.map((chip) => ({ label: "Thông số", value: chip }))
}

function pcSpecs(product: SampleProduct, text: string): Fact[] {
  const gpu = match(text, /RTX\s*\d+\s*(?:Ti)?|RX\s*\d+\s*(?:XT|GRE)?/i)
  const socket = socketOf(text)
  const power = gpu && /5070|5080|7800|9070/i.test(gpu) ? "750W" : gpu ? "650W" : "550W"
  return compact([
    ["CPU", match(text, /Core i[357]\s*\d+\w*|Ryzen\s*[579]\s*\d+\w*|7800X3D/i)],
    ["RAM", match(text, /\d+\s*GB/i)],
    ["Ổ cứng", match(text, /SSD\s*\d+\s*(?:GB|TB)/i)],
    ["Card đồ họa", gpu ?? "Không card rời"],
    ["Socket main", socket],
    ["Nguồn trong bộ", `${power} 80 Plus`],
    ["Tản", gpu && /5070|5080/i.test(gpu) ? "AIO 240mm" : "Khí"],
    ["Vỏ", product.useCase === "office" ? "Case văn phòng" : "Case kính kèm quạt"],
    ["Mục đích", product.useCase === "creator" ? "Đồ họa" : product.useCase === "gaming" ? "Gaming" : "Văn phòng"],
  ])
}

function vgaSpecs(product: SampleProduct, text: string): Fact[] {
  const memory = product.chips.find((chip) => /gb/i.test(chip))
  const kind = product.chips.find((chip) => /gddr|rdna/i.test(chip))
  const cooler = product.chips.find((chip) => /fan|tuf|trio/i.test(chip))
  const chip = match(text, /RTX\s*\d+\s*(?:Ti)?|RX\s*\d+\s*(?:XT|GRE)?/i)
  return compact([
    ["GPU", chip],
    ["Hãng", brands.find((item) => text.toLowerCase().includes(item.toLowerCase()))],
    ["Bộ nhớ", [memory, kind].filter(Boolean).join(" ")],
    ["Tản", cooler],
    ["Giao tiếp", "PCIe"],
    ["Nguồn đề nghị", chip && /5070|5080|7900|9070/i.test(chip) ? "750W" : "650W"],
    ["Xuất hình", "HDMI và DisplayPort"],
  ])
}

function cpuSpecs(product: SampleProduct, text: string): Fact[] {
  const noGraphics = /\d+F\b|KF\b/i.test(product.name)
  return compact([
    ["Dòng", match(product.name, /Core Ultra\s*\d+\s*\S+|Core i[357]\s*\S+|Ryzen\s*[579]\s*\S+/i)],
    ["Nhân", product.chips.find((chip) => /nhân/i.test(chip))],
    ["Luồng", match(product.name, /\d+\s*luồng/i)],
    ["Socket", product.chips.find((chip) => /LGA|AM\d/i.test(chip))],
    ["RAM hỗ trợ", product.chips.find((chip) => /DDR/i.test(chip))],
    ["Đóng gói", product.chips.find((chip) => /tray|box/i.test(chip))],
    ["Nhân đồ họa", noGraphics ? "Không" : undefined],
    ["Thế hệ", /arrow lake/i.test(text) ? "Arrow Lake" : /\bzen\s*5\b/i.test(text) ? "Zen 5" : /3D V-Cache/i.test(text) ? "3D V-Cache" : undefined],
  ])
}

function boardSpecs(product: SampleProduct, text: string): Fact[] {
  return compact([
    ["Hãng", brands.find((item) => text.toLowerCase().includes(item.toLowerCase()))],
    ["Chipset", match(product.name, /[ABZX]\d{3}\w*/i)],
    ["Socket", product.chips.find((chip) => /LGA|AM\d/i.test(chip))],
    ["RAM", product.chips.find((chip) => /DDR/i.test(chip))],
    ["Kích thước", product.chips.find((chip) => /ATX/i.test(chip))],
  ])
}

function ramSpecs(product: SampleProduct, text: string): Fact[] {
  const kit = match(product.name, /\d+x\d+/i)
  return compact([
    ["Thế hệ", product.chips.find((chip) => /DDR/i.test(chip))],
    ["Dung lượng", product.chips.find((chip) => /gb/i.test(chip))],
    ["Kit", kit ? kit.replace("x", " x ") : "1 thanh"],
    ["Bus", product.chips.find((chip) => /^\d{4}$/.test(chip)) ? `${product.chips.find((chip) => /^\d{4}$/.test(chip))}MHz` : undefined],
    ["Tản", /trắng/i.test(text) ? "Trắng" : "Có tản"],
  ])
}

function ssdSpecs(product: SampleProduct, text: string): Fact[] {
  return compact([
    ["Dung lượng", product.chips.find((chip) => /gb|tb/i.test(chip))],
    ["Giao tiếp", /sata/i.test(text) ? "SATA" : "NVMe"],
    ["Chuẩn", product.chips.find((chip) => /gen\d/i.test(chip))],
    ["Form", /2\.5/i.test(text) ? "2.5 inch" : "M.2"],
  ])
}

function hddSpecs(product: SampleProduct, text: string): Fact[] {
  return compact([
    ["Dung lượng", product.chips.find((chip) => /tb/i.test(chip))],
    ["Form", product.chips.find((chip) => /inch/i.test(chip)) ?? (/nas/i.test(text) ? "3.5 inch" : undefined)],
    ["Vòng quay", product.chips.find((chip) => /rpm/i.test(chip))],
    ["Bộ nhớ đệm", product.chips.find((chip) => /mb/i.test(chip))],
    ["Mục đích", /nas/i.test(text) ? "NAS" : "Lưu trữ gắn trong"],
  ])
}

function monitorSpecs(product: SampleProduct, text: string): Fact[] {
  const size = product.chips.find((chip) => /inch/i.test(chip))
  const curved = /cong|ultrawide/i.test(text)
  const resolution = /4k/i.test(text)
    ? "4K (3840 x 2160)"
    : /2k/i.test(text)
      ? "2K (2560 x 1440)"
      : /ultrawide/i.test(text)
        ? "3440 x 1440"
        : size && /^(24|25)\b/.test(size)
          ? "Full HD (1920 x 1080)"
          : undefined
  return compact([
    ["Kích thước", size],
    ["Tấm nền", product.chips.find((chip) => /ips|va|oled|tn/i.test(chip))],
    ["Tần số", product.chips.find((chip) => /hz/i.test(chip))],
    ["Độ phân giải", resolution],
    ["Tỷ lệ", curved ? "21:9" : "16:9"],
    ["Kiểu màn", curved ? "Cong" : "Phẳng"],
  ])
}

function labeled(product: SampleProduct, rows: [string, string | undefined][]): Fact[] {
  const facts = compact(rows)
  return facts.length > 0 ? facts : product.chips.map((chip) => ({ label: "Thông số", value: chip }))
}

function compact(rows: [string, string | undefined][]): Fact[] {
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []))
}

function match(text: string, pattern: RegExp) {
  return text.match(pattern)?.[0]?.trim()
}

function socketOf(text: string) {
  if (/7800X3D|7500F|7600|7700|9700/i.test(text)) return "AM5"
  if (/5600/i.test(text)) return "AM4"
  if (/Ultra/i.test(text)) return "LGA1851"
  if (/Core i[357]/i.test(text)) return "LGA1700"
  return undefined
}

function connection(text: string) {
  if (/bluetooth/i.test(text)) return "Bluetooth"
  if (/wireless|không dây|2\.4g/i.test(text)) return "Không dây"
  if (/có dây|usb/i.test(text)) return /usb/i.test(text) ? "USB" : "Có dây"
  return undefined
}
