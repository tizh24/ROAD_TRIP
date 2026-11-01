import type { TripListItem } from "@/features/trip-planning/api/trip-model";

export const statusLabels: Record<TripListItem["status"], string> = {
  PLANNING: "Sắp tới",
  ONGOING: "Đang trên đường",
  COMPLETED: "Đã hoàn thành",
  CANCELLED: "Đã hủy",
};

/** Badge colours per status, all from theme tokens so light and dark both work. */
export const statusTone: Record<TripListItem["status"], string> = {
  PLANNING: "bg-info-soft text-info",
  ONGOING: "bg-primary text-primary-foreground",
  COMPLETED: "bg-success-soft text-success",
  CANCELLED: "bg-secondary text-muted-foreground",
};

const dateFormatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const shortFormatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", timeZone: "UTC" });

const dayMs = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`).getTime();

export const formatDate = (date: string) => dateFormatter.format(new Date(utc(date)));
export const formatShortDate = (date: string) => shortFormatter.format(new Date(utc(date)));
export const formatDateRange = (start: string, end: string) => `${formatShortDate(start)} – ${formatDate(end)}`;

export function tripDays(trip: Pick<TripListItem, "startDate" | "endDate">) {
  const days = Math.round((utc(trip.endDate) - utc(trip.startDate)) / dayMs) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}

export function roleText(trip: Pick<TripListItem, "role" | "permission">) {
  if (trip.role === "OWNER") return "Chủ hành trình";
  return trip.permission === "EDIT" ? "Cùng chỉnh sửa" : "Chỉ xem";
}

/** Human countdown relative to `today` (YYYY-MM-DD): "Còn 5 ngày", "Ngày 2/4", "Đã kết thúc". */
export function tripCountdown(trip: TripListItem, today: string) {
  if (trip.status === "CANCELLED") return "Đã hủy";
  if (today < trip.startDate) {
    const left = Math.round((utc(trip.startDate) - utc(today)) / dayMs);
    return left === 1 ? "Khởi hành ngày mai" : `Còn ${left} ngày`;
  }
  if (today <= trip.endDate) {
    const current = Math.round((utc(today) - utc(trip.startDate)) / dayMs) + 1;
    return `Ngày ${current}/${tripDays(trip)}`;
  }
  return "Đã kết thúc";
}

/** 0–100 progress through an ongoing trip; 0 before it starts, 100 after it ends. */
export function tripProgress(trip: TripListItem, today: string) {
  if (today < trip.startDate) return 0;
  if (today > trip.endDate) return 100;
  const current = Math.round((utc(today) - utc(trip.startDate)) / dayMs) + 1;
  return Math.round((current / tripDays(trip)) * 100);
}

/** Decorative cover gradients (no photo data in the trip list API), rotated by position. */
export const coverGradients = [
  "from-primary to-[oklch(0.72_0.15_45)]",
  "from-teal to-[oklch(0.62_0.09_220)]",
  "from-[oklch(0.78_0.13_85)] to-primary",
  "from-[oklch(0.62_0.09_220)] to-[oklch(0.7_0.1_165)]",
] as const;
