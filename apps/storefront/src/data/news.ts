export type NewsPost = {
  slug: string
  title: string
  date: string
  summary: string
  body: string[]
}

export const newsPosts: NewsPost[] = [
  {
    slug: "chon-man-hinh-van-phong",
    title: "Chọn màn hình văn phòng: nhìn kích thước, tấm nền và cổng",
    date: "2026-11-20",
    summary: "24 inch Full HD là mức dễ dùng. 27 inch nên xem 2K nếu ngồi gần. Cổng HDMI và DisplayPort quyết định gắn được máy nào.",
    body: [
      "Với bàn làm việc thông thường, màn 24 inch Full HD để chữ đủ lớn và không phải scale hệ điều hành. Màn 27 inch Full HD chữ to hơn nhưng điểm ảnh thưa hơn; nếu chọn 27 inch thì nên xem bản 2K.",
      "Tấm nền IPS cho góc nhìn rộng, hợp khi có người ngồi cạnh. Tần số 75Hz hoặc 100Hz đã mượt hơn 60Hz cho văn phòng. Không cần đuổi 144Hz nếu máy không chơi game.",
      "Trước khi chốt, xem bảng thông số trên trang sản phẩm: độ phân giải, cổng hình, chân đế nghiêng hay nâng, và chuẩn VESA nếu muốn gắn tay đỡ. YN Store ghi những mục suy ra được từ cấu hình niêm yết, không bịa số đo lab.",
      "Khi nhận hàng, bật màn kiểm tra điểm chết và cổng trước khi ký. Đổi trả theo chính sách đang đăng.",
    ],
  },
  {
    slug: "giao-hang-va-kiem-tra",
    title: "Giao hàng và kiểm tra máy trước khi nhận",
    date: "2026-11-12",
    summary: "Đơn giao tận nơi hoặc nhận tại cửa hàng. Khách mở kiểm tra cùng nhân viên rồi mới nhận.",
    body: [
      "Ở bước giao nhận có hai cách: giao tận nơi hoặc nhận tại cửa hàng. Nội thành TP. Hồ Chí Minh có mức phí thấp hơn tỉnh khác. Giao nhanh là mức ưu tiên lấy hàng trong ngày làm việc, không phải cam kết giờ cố định.",
      "PC lắp sẵn được chạy thử trước khi giao. Linh kiện lẻ giữ nguyên seal nếu hàng mới. Khi nhận, đối chiếu tên hàng, số lượng và tình trạng vỏ hộp.",
      "Thanh toán tiền mặt khi nhận, hoặc chuyển khoản trong 24 giờ. Quá hạn mà cửa hàng chưa nhận được tiền thì đơn chuyển khoản tự đóng và hàng được mở bán lại.",
    ],
  },
  {
    slug: "tra-gop-va-hoa-don",
    title: "Trả góp và hóa đơn công ty",
    date: "2026-10-28",
    summary: "Trả góp do cửa hàng gọi xác nhận hồ sơ. Hóa đơn công ty ghi ở bước giao nhận, chưa nối cổng ngân hàng.",
    body: [
      "Nếu muốn trả góp, đánh dấu ở bước xác nhận đơn. Cửa hàng gọi lại để xem hồ sơ. Trang web chưa kết nối ngân hàng hay công ty tài chính, nên số tháng chỉ là ước tính để tham khảo.",
      "Cần hóa đơn công ty thì điền tên đơn vị, mã số thuế 10 hoặc 13 số và địa chỉ trên hóa đơn. Thông tin này đi cùng đơn để kế toán xuất.",
      "Mã giảm đang mở: YN10 giảm 10% tiền hàng, tối đa 500.000đ. FREESHIP miễn phí vận chuyển. Nhập ở giỏ hoặc ở bước giao nhận.",
    ],
  },
]

export function findNews(slug: string) {
  return newsPosts.find((post) => post.slug === slug) ?? null
}
