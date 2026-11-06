import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

type Stop = TripDetail["days"][number]["stops"][number];

/** Move up / down, move to another day and delete for one stop. */
export default function StopControls({
  stop,
  index,
  count,
  days,
  activeDayId,
  busy,
  onReorder,
  onMove,
  onRemove,
}: {
  stop: Stop;
  index: number;
  count: number;
  days: TripDetail["days"];
  activeDayId: string;
  busy: boolean;
  onReorder: (stopId: string, direction: -1 | 1) => void;
  onMove: (stopId: string, targetDayId: string) => void;
  onRemove: (stop: { id: string; name: string }) => void;
}) {
  return (
    <>
      <Button type="button" variant="outline" size="sm" aria-label={`Đưa ${stop.name} lên`} disabled={index === 0 || busy} onClick={() => onReorder(stop.id, -1)}>
        <ChevronUp aria-hidden="true" /> Lên
      </Button>
      <Button type="button" variant="outline" size="sm" aria-label={`Đưa ${stop.name} xuống`} disabled={index === count - 1 || busy} onClick={() => onReorder(stop.id, 1)}>
        <ChevronDown aria-hidden="true" /> Xuống
      </Button>
      {days.length > 1 && (
        <select
          aria-label={`Chuyển ${stop.name} sang ngày khác`}
          value=""
          disabled={busy}
          onChange={(event) => {
            if (event.target.value) onMove(stop.id, event.target.value);
          }}
          className="field min-h-9 w-auto py-1 text-xs"
        >
          <option value="">Chuyển sang ngày…</option>
          {days
            .filter((day) => day.id !== activeDayId)
            .map((day) => (
              <option key={day.id} value={day.id}>
                Ngày {day.dayIndex} · {day.date}
              </option>
            ))}
        </select>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Xóa ${stop.name}`}
        disabled={busy}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => onRemove({ id: stop.id, name: stop.name })}
      >
        <Trash2 aria-hidden="true" /> Xóa
      </Button>
    </>
  );
}
