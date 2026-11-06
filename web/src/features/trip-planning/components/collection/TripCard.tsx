import Link from "next/link";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { coverFor, dayAndMonth, formatDateRange, statusLabels, tripCountdown, tripDays } from "../trip-display";

/** One trip card: gradient cover with countdown, date range and three facts. */
export default function TripCard({ trip, today }: { trip: TripListItem; today: string }) {
  const start = dayAndMonth(trip.startDate);

  return (
    <Link
      href={`/planner/${trip.id}`}
      className="group glass flex h-full min-w-0 flex-col overflow-hidden transition-all hover:border-primary/40 hover:shadow-float focus-visible:shadow-float"
    >
      <div className="relative aspect-[4/3]" style={{ backgroundImage: coverFor(trip.id) }}>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-[0.6875rem] font-bold text-slate-900">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${trip.status === "ONGOING" ? "bg-emerald-500" : "bg-sky-500"}`} />
          {trip.status === "PLANNING" || trip.status === "ONGOING" ? tripCountdown(trip, today) : statusLabels[trip.status]}
        </span>
        <h3 className="absolute inset-x-4 bottom-3 line-clamp-2 break-words text-xl font-bold leading-tight text-white">{trip.title}</h3>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="truncate text-center text-xs text-muted-foreground">{formatDateRange(trip.startDate, trip.endDate)}</p>
        <dl className="mt-auto grid grid-cols-3 gap-2 border-t pt-3 text-center">
          <Stat label="Ngày" value={String(tripDays(trip))} />
          <Stat label="Khởi hành" value={`${start.day} ${start.month}`} />
          <Stat label="Vai trò" value={trip.role === "OWNER" ? "Chủ" : trip.permission === "EDIT" ? "Sửa" : "Xem"} />
        </dl>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dd className="truncate text-base font-bold tabular-nums">{value}</dd>
      <dt className="eyebrow mt-1.5 truncate">{label}</dt>
    </div>
  );
}
