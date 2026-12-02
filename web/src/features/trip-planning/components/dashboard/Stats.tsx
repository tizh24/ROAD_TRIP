import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { tripDays } from "../trip-display";

/** Three headline numbers derived from the loaded trip list. */
export default function Stats({ trips, today }: { trips: readonly TripListItem[]; today: string }) {
  const active = trips.filter((trip) => trip.status === "ONGOING").length;
  const upcoming = trips.filter((trip) => trip.status === "PLANNING" && trip.endDate >= today).length;
  const done = trips.filter((trip) => trip.status === "COMPLETED").length;
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);

  return (
    <section aria-label="Số liệu hành trình" className="grid divide-y overflow-hidden rounded-lg border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <StatCard label="Tổng hành trình" value={trips.length} hint={`${active} đang đi · ${upcoming} sắp khởi hành`} />
      <StatCard label="Đã hoàn thành" value={done} hint="hành trình đã khép lại" />
      <StatCard label="Tổng số ngày" value={totalDays} unit="ngày" hint="trên mọi hành trình" />
    </section>
  );
}

function StatCard({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: number;
  unit?: string;
  hint: string;
}) {
  return (
    <div className="min-w-0 p-5">
      <p className="truncate text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">
        {value}
        {unit && <span className="ml-1.5 text-sm font-normal text-muted-foreground">{unit}</span>}
      </p>
      <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
