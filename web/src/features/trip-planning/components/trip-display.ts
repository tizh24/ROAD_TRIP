import type { TripListItem } from "@/features/trip-planning/api/trip-model";

export const statusLabels: Record<TripListItem["status"], string> = {
  PLANNING: "Sắp tới",
  ONGOING: "Đang trên đường",
  COMPLETED: "Đã hoàn thành",
  CANCELLED: "Đã hủy",
};

/** Soft badge colours per status, all from theme tokens so light and dark both work. */
export const statusTone: Record<TripListItem["status"], string> = {
  PLANNING: "bg-info-soft text-info",
  ONGOING: "bg-success-soft text-success",
  COMPLETED: "bg-primary-soft text-primary-ink",
  CANCELLED: "bg-secondary text-muted-foreground",
};

const dateFormatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const shortFormatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", timeZone: "UTC" });

const dayMs = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`).getTime();

export const formatDate = (date: string) => dateFormatter.format(new Date(utc(date)));
export const formatShortDate = (date: string) => shortFormatter.format(new Date(utc(date)));
export const formatDateRange = (start: string, end: string) => `${formatShortDate(start)} – ${formatDate(end)}`;

/** Day-of-month and abbreviated month, e.g. { day: "02", month: "thg 11" }. */
export function dayAndMonth(date: string) {
  const parts = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", timeZone: "UTC" }).formatToParts(new Date(utc(date)));
  return {
    day: parts.find((part) => part.type === "day")?.value ?? "",
    month: parts.find((part) => part.type === "month")?.value ?? "",
  };
}

export function tripDays(trip: Pick<TripListItem, "startDate" | "endDate">) {
  const days = Math.round((utc(trip.endDate) - utc(trip.startDate)) / dayMs) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}

export function roleText(trip: Pick<TripListItem, "role" | "permission">) {
  if (trip.role === "OWNER") return "Chủ hành trình";
  return trip.permission === "EDIT" ? "Cùng chỉnh sửa" : "Chỉ xem";
}

/** Whole days from `today` (YYYY-MM-DD) until the trip starts; negative once it has started. */
export function daysUntilStart(trip: Pick<TripListItem, "startDate">, today: string) {
  return Math.round((utc(trip.startDate) - utc(today)) / dayMs);
}

/** Human countdown relative to `today`: "Còn 5 ngày", "Ngày 2/4", "Đã kết thúc". */
export function tripCountdown(trip: TripListItem, today: string) {
  if (trip.status === "CANCELLED") return "Đã hủy";
  if (today < trip.startDate) {
    const left = daysUntilStart(trip, today);
    return left === 1 ? "Ngày mai" : `Còn ${left} ngày`;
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

/**
 * Route photography used consistently across list, public detail and dashboard cards.
 * The id chooses a stable image so a trip remains recognisable across the product.
 */
export const coverArt = [
  "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80')",
  "url('https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80')",
  "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80')",
  "url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80')",
  "url('https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80')",
  "url('https://images.unsplash.com/photo-1494783367193-149034c05e8f?auto=format&fit=crop&w=1200&q=80')",
] as const;

export function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return coverArt[hash % coverArt.length];
}
