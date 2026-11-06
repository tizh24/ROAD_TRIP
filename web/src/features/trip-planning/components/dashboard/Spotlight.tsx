import Link from "next/link";
import { ChevronRight, Clock, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import {
  coverFor,
  daysUntilStart,
  formatDateRange,
  roleText,
  statusLabels,
  tripCountdown,
  tripDays,
  tripProgress,
} from "../trip-display";

/** Spotlight trip: cover with countdown on the left, facts, progress and quick actions on the right. */
export default function Spotlight({ trip, today }: { trip: TripListItem; today: string }) {
  const ongoing = trip.status === "ONGOING";
  const progress = tripProgress(trip, today);
  const until = daysUntilStart(trip, today);

  return (
    <section aria-label="Hành trình nổi bật" className="glass grid min-w-0 overflow-hidden md:grid-cols-12">
      <div className="relative isolate min-h-60 md:col-span-5" style={{ backgroundImage: coverFor(trip.id) }}>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-xl border border-white bg-white/90 px-3 py-1.5 text-slate-900 shadow-sm backdrop-blur-md">
          <Clock className="size-4 text-sky-600" aria-hidden="true" />
          <div>
            <p className="text-[0.625rem] leading-none font-bold tracking-wider text-slate-500 uppercase">{ongoing ? "Đang đi" : "Đếm ngược"}</p>
            <p className="text-xs font-bold text-sky-700">{tripCountdown(trip, today)}</p>
          </div>
        </div>
        <div className="absolute inset-x-3.5 bottom-3.5 text-white">
          <span className="rounded-lg bg-sky-500/80 px-2 py-0.5 text-[0.625rem] font-semibold">Hành trình nổi bật</span>
          <p className="mt-1 text-xs font-medium text-slate-200">{formatDateRange(trip.startDate, trip.endDate)}</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-4 p-5 md:col-span-7">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-ink">
              {tripDays(trip)} ngày · {roleText(trip)}
            </span>
            <span className="text-xs font-bold text-muted-foreground">{statusLabels[trip.status]}</span>
          </div>
          <h2 className="line-clamp-2 break-words text-lg font-bold leading-snug">{trip.title}</h2>
        </div>

        <div className="space-y-2 rounded-xl border bg-muted/60 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">{ongoing ? "Tiến độ chuyến đi" : "Khởi hành sau"}</span>
            <span className="font-bold text-primary-ink tabular-nums">{ongoing ? `${progress}%` : `${until} ngày`}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Tiến độ chuyến đi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ongoing ? progress : 0}
            className="h-2 w-full overflow-hidden rounded-full bg-border"
          >
            <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500" style={{ width: `${ongoing ? progress : 0}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button asChild variant="outline" className="border-teal/30 bg-teal-soft text-teal hover:bg-teal-soft/70">
            <Link href={`/road/${trip.id}`}>
              <Navigation aria-hidden="true" />
              Chế độ đi đường
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/planner/${trip.id}`} aria-label={`Mở hành trình ${trip.title}`}>
              Mở lịch trình
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
