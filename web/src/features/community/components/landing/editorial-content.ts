// =====================================================================================
// HARDCODED CONTENT for the editorial landing (copied from the supplied design).
// Nothing here comes from the backend. Each block says what to replace it with.
// =====================================================================================

// Photos are listed by slot in ./landing-images.ts (all placeholders). `img` keeps the old short names for the cards below.
import { imageSlots } from "./landing-images";

export const img = {
  hero: imageSlots.hero.src,
  sapa: imageSlots.destinationSapa.src,
  hoiAn: imageSlots.destinationHoiAn.src,
  ninhBinh: imageSlots.destinationNinhBinh.src,
  nhaTrang: imageSlots.destinationNhaTrang.src,
  phuQuoc: imageSlots.destinationPhuQuoc.src,
  linh: imageSlots.testimonialLinh.src,
  dat: imageSlots.testimonialDat.src,
} as const;

// TODO(hardcode): marketing numbers. Replace with real counts (e.g. count of trips, rating source)
// or remove before launch: they are not measured anywhere.
export const stats = [
  { value: "50.000+", label: "Hành trình đã tạo" },
  { value: "4.9/5.0", label: "Đánh giá trải nghiệm" },
  { value: "63/63", label: "Tỉnh thành bao phủ" },
] as const;

// TODO(hardcode): testimonial shown on the about image. Replace with a real, consented quote.
export const aboutQuote = {
  text: "Tripz giúp tôi tìm thấy một Hội An hoàn toàn khác—thong dong, thanh bình và đúng như mơ ước.",
  author: "— Minh Trí, Founder @ DesignLab",
};

// Destination cards. They link to /explore?q=<q>. Placeholder photos: see landing-images.ts.
export const destinationCards = [
  { span: "md:col-span-7", h: "h-[420px]", img: img.sapa, alt: "Sa Pa", tag: "Tây Bắc", title: "Sa Pa", titleCls: "text-3xl sm:text-4xl", desc: "Fansipan, bản Cát Cát, ruộng bậc thang. Đèo nhiều, trời lạnh về đêm.", q: "Sa Pa" },
  { span: "md:col-span-5", h: "h-[420px]", img: img.hoiAn, alt: "Hội An", tag: "Miền Trung", title: "Hội An", titleCls: "text-3xl", desc: "Phố cổ và sông Hoài, đi bộ là chính. Hợp ghé sau đèo Hải Vân.", q: "Hội An" },
  { span: "md:col-span-4", h: "h-[360px]", img: img.ninhBinh, alt: "Ninh Bình", tag: "Đồng bằng sông Hồng", title: "Ninh Bình", titleCls: "text-2xl", q: "Ninh Bình" },
  { span: "md:col-span-4", h: "h-[360px]", img: img.nhaTrang, alt: "Nha Trang", tag: "Nam Trung Bộ", title: "Nha Trang", titleCls: "text-2xl", q: "Nha Trang" },
  { span: "md:col-span-4", h: "h-[360px]", img: img.phuQuoc, alt: "Phú Quốc", tag: "Đảo phía Nam", title: "Phú Quốc", titleCls: "text-2xl", q: "Phú Quốc" },
] as const;

// TODO(hardcode): testimonials from invented people. Replace with real, consented quotes.
export const testimonials = [
  { img: img.linh, name: "Hải Linh", role: "Travel Blogger • Hà Nội", text: "Tripz tiết kiệm cho tôi hàng tuần liền tìm kiếm thông tin lẻ tẻ trên mạng. Lịch trình AI đề xuất cực kỳ chính xác về thời gian di chuyển, lại có những quán cà phê ẩn mình vô cùng gu." },
  { img: img.dat, name: "Trần Hoàng Đạt", role: "Architect • TP. Hồ Chí Minh", text: "Cảm giác cầm một lịch trình thiết kế đẹp như tạp chí Kinfolk khiến mỗi bước chân du lịch trở nên thư thái hơn hẳn. Tôi đặc biệt thích tính năng ước tính ngân sách thông minh." },
] as const;

// TODO(hardcode): footer columns. Several links are "#" placeholders; point them at real pages.
export const footerColumns = [
  { title: "Khám Phá", links: [["Tây Bắc", "/explore?q=Tây Bắc"], ["Di Sản Miền Trung", "/explore?q=Miền Trung"], ["Biển Đảo Phương Nam", "/explore?q=Phú Quốc"], ["Văn Hóa Ẩm Thực", "#"]], span: "md:col-span-2" },
  { title: "Sản Phẩm", links: [["Tạo Lịch Trình AI", "/planner/new"], ["Bộ Sưu Tập Mẫu", "/explore"], ["Cộng Đồng Lữ Khách", "/feed"], ["Ứng Dụng Di Động", "#"]], span: "md:col-span-2" },
  { title: "Về Tripz", links: [["Câu Chuyện Thương Hiệu", "#about"], ["Tuyển Dụng", "#"], ["Điều Khoản & Bảo Mật", "#"], ["Liên Hệ Truyền Thông", "#"]], span: "md:col-span-3" },
] as const;

// TODO(hardcode): social URLs (all "#").
export const socials = ["Instagram", "Facebook", "YouTube", "TikTok"] as const;
