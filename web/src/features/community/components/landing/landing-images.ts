// =====================================================================================
// IMAGE SLOTS of the landing and sign-in screens. One entry per place a photo appears.
// Every `src` below is a PLACEHOLDER (Unsplash stock or a local stand-in); no real Tripz photo exists yet.
//
// To use a real photo: drop the file into src/assets/landing, import it here and set it as `src`.
// Nothing else needs to change: components read their image from this list only.
// TODO(real-content): replace each slot. `size` is the smallest source that still looks sharp.
// =====================================================================================

export const imageSlots = {
  hero: { src: "https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=2000&auto=format&fit=crop", size: "2400×1400", note: "Toàn cảnh cung đường, đặt tên chủ thể ở nửa trái để chữ không đè lên." },
  destinationSapa: { src: "https://images.unsplash.com/photo-1540611025311-01df3cef54b5?q=80&w=1200&auto=format&fit=crop", size: "1600×1000", note: "Thẻ lớn 7/12, ngang." },
  destinationHoiAn: { src: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop", size: "1200×1400", note: "Hiện là ảnh đồ nướng, KHÔNG phải Hội An: thay trước khi ra mắt." },
  destinationNinhBinh: { src: "https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=800&auto=format&fit=crop", size: "1000×900", note: "Đang dùng chung ảnh với hero." },
  destinationNhaTrang: { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop", size: "1000×900", note: "Thẻ nhỏ 4/12." },
  destinationPhuQuoc: { src: "https://images.unsplash.com/photo-1512100356356-de1b84283e18?q=80&w=800&auto=format&fit=crop", size: "1000×900", note: "Thẻ nhỏ 4/12." },
  testimonialLinh: { src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop", size: "200×200", note: "Chân dung người thật có đồng ý; chỉ cần khi nội dung lời chứng thực là thật." },
  testimonialDat: { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop", size: "200×200", note: "Như trên." },
} as const;

/** Local stand-ins live in src/assets/landing (see CREDITS.md there): about section photo and the sign-in side photo. */
export type ImageSlot = keyof typeof imageSlots;
