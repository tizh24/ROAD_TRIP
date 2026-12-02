import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicTrip } from "@/features/trip-planning/api/public-trips";
import { coverFor } from "../trip-display";

function calculateDays(start: string, end: string): number {
  const diff = Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
  return Math.max(1, Math.round(diff / 86_400_000) + 1);
}

/** Public trip card in the landing's photo-card style. Always links to /trip/[id], never to the road cockpit. */
export default function PublicTripCard({ trip }: { trip: PublicTrip }) {
  const days = calculateDays(trip.startDate, trip.endDate);
  return (
    <Link
      href={`/trip/${trip.id}`}
      className="group relative flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-2xl shadow-md outline-none transition-shadow duration-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        style={{ backgroundImage: coverFor(trip.id) }}
      />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <span className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 font-mono text-xs text-white backdrop-blur-md">{days} ngày</span>
      <span className="relative flex flex-col gap-2 p-6 text-white">
        <span className="line-clamp-2 font-serif text-2xl font-normal leading-snug">{trip.title}</span>
        <span className="line-clamp-2 text-xs font-light leading-relaxed text-white/80 sm:text-sm">{trip.description ?? "Lộ trình khám phá tự do và trải nghiệm bản địa."}</span>
        <span className="mt-3 flex items-center justify-between gap-2 border-t border-white/20 pt-3 text-xs">
          <span className="font-semibold uppercase tracking-widest tabular-nums text-brand-orange">
            {trip.budgetAmount.toLocaleString("vi-VN")} {trip.currency}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            Xem lộ trình <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
    </Link>
  );
}
