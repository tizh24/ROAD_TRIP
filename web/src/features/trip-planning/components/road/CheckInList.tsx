import Link from "next/link";
import { Check, CheckCircle2, Circle, ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

type Day = TripDetail["days"][number];

/** Per-stop check-in cards for the selected day, with Google Maps directions. */
export default function CheckInList({
  tripId,
  day,
  checkIns,
  onToggle,
}: {
  tripId: string;
  day: Day;
  checkIns: Record<string, boolean>;
  onToggle: (stopId: string) => void;
}) {
  const done = day.stops.filter((stop) => checkIns[stop.id]).length;

  return (
    <section className="glass space-y-3 p-5" aria-labelledby="active-day-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="active-day-heading" className="text-xs font-bold tracking-wider uppercase">
          Check-in ngày {day.dayIndex}
        </h2>
        <p className="rounded-lg bg-muted px-2.5 py-1 text-[0.6875rem] font-semibold tabular-nums text-muted-foreground">
          Đã đến {done}/{day.stops.length} điểm
        </p>
      </div>

      {day.stops.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center">
          <h3 className="text-base font-semibold">Chưa có điểm dừng cho ngày này</h3>
          <p className="mt-1 text-sm text-muted-foreground">Quay lại giao diện chỉnh sửa để thêm các điểm đến vào hành trình.</p>
          <Button asChild className="mt-5">
            <Link href={`/planner/${tripId}`}>Thêm điểm dừng vào kế hoạch</Link>
          </Button>
        </div>
      ) : (
        <ol className="space-y-2.5">
          {day.stops.map((stop, index) => {
            const checkedIn = !!checkIns[stop.id];
            const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${stop.latitude},${stop.longitude}`)}`;
            return (
              <li key={stop.id} className="rounded-xl border border-border/80 bg-muted/60 p-3.5">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[0.6875rem] font-bold ${checkedIn ? "bg-teal text-teal-foreground" : "bg-slate-300 text-slate-800"}`}>
                    {checkedIn ? <Check className="size-3.5" aria-hidden="true" /> : stop.stopIndex}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className={`text-sm font-bold ${checkedIn ? "text-muted-foreground line-through" : ""}`}>{stop.name}</h3>
                      <span className={`text-[0.6875rem] ${checkedIn ? "font-semibold text-teal" : "text-muted-foreground"}`}>{checkedIn ? "Đã đến" : `Chặng ${index + 1}`}</span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{stop.address}</span>
                    </p>
                    {stop.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        <strong className="font-semibold text-foreground">Ghi chú:</strong> {stop.notes}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Button type="button" size="sm" variant={checkedIn ? "outline" : "default"} className={checkedIn ? "" : "bg-teal text-teal-foreground hover:bg-teal/90"} onClick={() => onToggle(stop.id)}>
                        {checkedIn ? <Circle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
                        {checkedIn ? "Đánh dấu chưa đến" : "Đã đến nơi"}
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <a href={directions} target="_blank" rel="noopener noreferrer">
                          <ExternalLink aria-hidden="true" /> Chỉ đường Google Maps
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
