import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicTrip } from "@/features/trip-planning/api/public-trips";
import { coverFor } from "../trip-display";

function calculateDays(start: string, end: string): number {
  const diff = Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
  return Math.max(1, Math.round(diff / 86_400_000) + 1);
}

/** Public trip card. Always links to /trip/[id], never to the road cockpit. */
export default function PublicTripCard({ trip }: { trip: PublicTrip }) {
  const days = calculateDays(trip.startDate, trip.endDate);
  return (
    <Link href={`/trip/${trip.id}`} className="focus-ring group glass flex h-full flex-col overflow-hidden transition-all hover:border-primary/40 hover:shadow-float">
      <span className="relative block aspect-[16/9]" style={{ backgroundImage: coverFor(trip.id) }}>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
        <span className="absolute top-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 text-[0.6875rem] font-bold text-slate-900">{days} ngày</span>
      </span>
      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="line-clamp-2 text-sm font-bold">{trip.title}</span>
        <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{trip.description ?? "Lộ trình khám phá tự do và trải nghiệm bản địa."}</span>
        <span className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-xs">
          <span className="font-bold tabular-nums">
            {trip.budgetAmount.toLocaleString("vi-VN")} {trip.currency}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-primary-soft px-2.5 py-1.5 font-semibold text-primary-ink">
            Xem lộ trình <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </span>
        </span>
      </span>
    </Link>
  );
}
