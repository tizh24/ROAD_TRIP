const dateFormatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });

export const formatMoney = (amount: number, currency = "VND") =>
  currency === "VND" ? `${amount.toLocaleString("vi-VN")} ₫` : `${amount.toLocaleString("vi-VN")} ${currency}`;

export const formatDay = (iso: string | null | undefined) => (iso ? dateFormatter.format(new Date(`${iso}T00:00:00Z`)) : "—");

export const percent = (part: number, total: number) => (total > 0 ? Math.min(100, Math.round((part / total) * 100)) : 0);

const statusTone: Record<string, string> = {
  PAID: "bg-success-soft text-success",
  ACTIVE: "bg-success-soft text-success",
  DELIVERED: "bg-success-soft text-success",
  SHIPPED: "bg-info-soft text-info",
  PRINTING: "bg-info-soft text-info",
  SCHEDULED: "bg-info-soft text-info",
  DUE: "bg-warning-soft text-warning",
  PENDING: "bg-warning-soft text-warning",
  PAUSED: "bg-warning-soft text-warning",
  DRAFT: "bg-secondary text-muted-foreground",
  ENDED: "bg-secondary text-muted-foreground",
  REFUNDED: "bg-destructive/10 text-destructive",
};
const statusLabel: Record<string, string> = {
  PAID: "Đã thanh toán", ACTIVE: "Đang chạy", DELIVERED: "Đã giao", SHIPPED: "Đang giao", PRINTING: "Đang in", SCHEDULED: "Đã lên lịch",
  DUE: "Chờ thanh toán", PENDING: "Đang chờ", PAUSED: "Tạm dừng", DRAFT: "Bản nháp", ENDED: "Đã kết thúc", REFUNDED: "Đã hoàn tiền",
};

export const statusClass = (status: string) => statusTone[status] ?? "bg-secondary text-muted-foreground";
export const statusText = (status: string) => statusLabel[status] ?? status;
