import { CalendarDays, CheckCircle2, Route, type LucideIcon } from "lucide-react";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { tripDays } from "../trip-display";

/** Three headline numbers derived from the loaded trip list. */
export default function Stats({ trips, today }: { trips: readonly TripListItem[]; today: string }) {
  const active = trips.filter((trip) => trip.status === "ONGOING").length;
  const upcoming = trips.filter((trip) => trip.status === "PLANNING" && trip.endDate >= today).length;
  const done = trips.filter((trip) => trip.status === "COMPLETED").length;
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);

  return (
    <section aria-label="Số liệu hành trình" className="grid gap-4 sm:grid-cols-3">
      <StatCard icon={Route} tone="bg-primary-soft text-primary border-primary/20" label="Tổng hành trình" value={trips.length} hint={`${active} đang đi · ${upcoming} sắp khởi hành`} />
      <StatCard icon={CheckCircle2} tone="bg-teal-soft text-teal border-teal/20" label="Đã hoàn thành" value={done} hint="hành trình đã khép lại" />
      <StatCard icon={CalendarDays} tone="bg-warning-soft text-warning border-warning/20" label="Tổng số ngày" value={totalDays} unit="ngày" hint="trên mọi hành trình" />
    </section>
  );
}

function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  unit?: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="glass flex min-w-0 items-center gap-3.5 p-4">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl border ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold tabular-nums">
          {value}
          {unit && <span className="ml-1.5 text-sm font-medium text-muted-foreground">{unit}</span>}
        </p>
        <p className="truncate text-[0.6875rem] text-muted-foreground/80">{hint}</p>
      </div>
    </div>
  );
}
