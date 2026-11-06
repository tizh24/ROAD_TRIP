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
 * Cover art in the workbench's Airy Breeze range: sky, sea, emerald and dusk gradients with soft glows.
 * Hue is chosen from the trip id so a trip keeps the same cover everywhere.
 */
export const coverArt = [
  // sea: sky into deep ocean
  "radial-gradient(120% 90% at 85% 0%, oklch(0.88 0.09 215 / 0.95), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.3 0.08 250 / 0.9), transparent 60%), linear-gradient(160deg, oklch(0.62 0.14 235), oklch(0.32 0.08 250))",
  // lagoon: cyan into teal
  "radial-gradient(120% 90% at 90% 0%, oklch(0.9 0.08 195 / 0.9), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.3 0.06 215 / 0.9), transparent 60%), linear-gradient(150deg, oklch(0.62 0.11 200), oklch(0.33 0.07 225))",
  // forest: mint into pine
  "radial-gradient(120% 90% at 15% 0%, oklch(0.88 0.1 160 / 0.85), transparent 55%), radial-gradient(90% 90% at 100% 100%, oklch(0.27 0.05 200 / 0.9), transparent 60%), linear-gradient(150deg, oklch(0.58 0.12 165), oklch(0.3 0.06 195))",
  // mountain: periwinkle into indigo
  "radial-gradient(120% 90% at 90% 0%, oklch(0.84 0.09 270 / 0.9), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.26 0.07 265 / 0.9), transparent 60%), linear-gradient(145deg, oklch(0.56 0.14 262), oklch(0.29 0.08 265))",
  // sunrise: amber over sky
  "radial-gradient(120% 90% at 0% 0%, oklch(0.9 0.11 85 / 0.9), transparent 52%), radial-gradient(90% 90% at 100% 100%, oklch(0.3 0.08 240 / 0.9), transparent 60%), linear-gradient(150deg, oklch(0.7 0.12 215), oklch(0.36 0.08 245))",
  // dusk: sky into violet
  "radial-gradient(120% 90% at 100% 100%, oklch(0.78 0.1 330 / 0.8), transparent 55%), radial-gradient(90% 90% at 0% 0%, oklch(0.86 0.07 225 / 0.85), transparent 55%), linear-gradient(140deg, oklch(0.6 0.13 250), oklch(0.32 0.09 300))",
] as const;

export function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return coverArt[hash % coverArt.length];
}
