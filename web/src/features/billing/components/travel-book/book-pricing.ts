import type { TravelBookRecord } from "@/features/billing/api/billing";

export type BookFormat = TravelBookRecord["format"];

export const formatPricing: Record<BookFormat, { price: number; label: string; desc: string }> = {
  DIGITAL_PDF: { price: 99000, label: "Bản Kỹ Thuật Số (PDF)", desc: "Tải về tức thì, sắc nét cho iPad/Laptop" },
  SOFTCOVER: { price: 299000, label: "Bìa Mềm Tinh Tế", desc: "Khổ vuông 20x20cm, giấy mỹ thuật 200gsm" },
  HARDCOVER: { price: 499000, label: "Bìa Cứng Sang Trọng", desc: "Bìa bọc vải ép nhũ kim, đóng gáy thủ công" },
};

export const money = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;
