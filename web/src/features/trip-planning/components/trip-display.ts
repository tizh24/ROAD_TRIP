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
  ONGOING: "bg-brand-soft text-brand-ink",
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
 * Richer cover art: layered radial glows over a two-tone base give each trip its own mood
 * without photos. Hue is chosen from the trip id so a trip keeps the same cover everywhere.
 */
export const coverArt = [
  // dusk: terracotta into plum
  "radial-gradient(120% 90% at 88% 0%, oklch(0.8 0.12 65 / 0.85), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.32 0.08 335 / 0.9), transparent 60%), linear-gradient(135deg, oklch(0.58 0.12 42), oklch(0.3 0.07 310))",
  // sea: teal into deep blue
  "radial-gradient(120% 90% at 85% 0%, oklch(0.82 0.09 190 / 0.9), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.28 0.06 250 / 0.9), transparent 60%), linear-gradient(160deg, oklch(0.56 0.09 205), oklch(0.28 0.05 245))",
  // forest: sage into pine
  "radial-gradient(120% 90% at 15% 0%, oklch(0.84 0.1 125 / 0.85), transparent 55%), radial-gradient(90% 90% at 100% 100%, oklch(0.26 0.05 190 / 0.9), transparent 60%), linear-gradient(150deg, oklch(0.52 0.09 150), oklch(0.27 0.05 185))",
  // mountain: periwinkle into indigo
  "radial-gradient(120% 90% at 90% 0%, oklch(0.8 0.09 295 / 0.9), transparent 55%), radial-gradient(90% 90% at 0% 100%, oklch(0.25 0.06 265 / 0.9), transparent 60%), linear-gradient(145deg, oklch(0.52 0.1 275), oklch(0.27 0.06 262))",
  // desert: amber into umber
  "radial-gradient(120% 90% at 0% 0%, oklch(0.87 0.1 88 / 0.9), transparent 52%), radial-gradient(90% 90% at 100% 100%, oklch(0.28 0.06 35 / 0.9), transparent 60%), linear-gradient(150deg, oklch(0.62 0.11 65), oklch(0.34 0.07 40))",
  // rose clay: dusty rose into wine
  "radial-gradient(120% 90% at 100% 100%, oklch(0.76 0.1 15 / 0.85), transparent 55%), radial-gradient(90% 90% at 0% 0%, oklch(0.84 0.07 40 / 0.8), transparent 55%), linear-gradient(140deg, oklch(0.58 0.1 20), oklch(0.3 0.06 350))",
] as const;

export function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return coverArt[hash % coverArt.length];
}
