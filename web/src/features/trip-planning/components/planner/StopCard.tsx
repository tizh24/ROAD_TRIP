"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Textarea } from "@/components/ui/textarea";
import { updateStop } from "@/features/trip-planning/api/trips";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

type Stop = TripDetail["days"][number]["stops"][number];

/** One numbered timeline card: name, address, autosaving note and the editor controls. */
export default function StopCard({
  stop,
  tripId,
  selected,
  onSelect,
  editable,
  controls,
  onRefresh,
}: {
  stop: Stop;
  tripId: string;
  selected: boolean;
  onSelect: () => void;
  editable: boolean;
  controls: ReactNode;
  onRefresh: () => Promise<void>;
}) {
  const [notes, setNotes] = useState(stop.notes ?? "");
  const [status, setStatus] = useState<"saved" | "saving" | "failed">("saved");

  useEffect(() => {
    if (!editable || notes === (stop.notes ?? "")) return;
    const timer = window.setTimeout(async () => {
      setStatus("saving");
      try {
        await updateStop(tripId, { ...stop, notes: notes || null });
        setStatus("saved");
        await onRefresh();
      } catch {
        setStatus("failed");
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [editable, notes, onRefresh, stop, tripId]);

  return (
    <li
      onClick={onSelect}
      className={`relative cursor-pointer rounded-xl border p-4 transition-all ${
        selected ? "border-primary/60 bg-primary-soft/70 shadow-xs" : "border-border/80 bg-muted/60 hover:bg-card"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-4 -left-[1.85rem] grid size-5 place-items-center rounded-full border-2 border-card text-[0.625rem] font-bold shadow-xs ${
          selected ? "bg-primary text-primary-foreground" : "bg-slate-300 text-slate-800"
        }`}
      >
        {stop.stopIndex}
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-bold">
          <span className="sr-only">Điểm dừng {stop.stopIndex}: </span>
          {stop.name}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{stop.address}</p>
        {editable ? (
          <label className="mt-3 block text-xs font-semibold" onClick={(event) => event.stopPropagation()}>
            Ghi chú
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="field mt-1 min-h-20"
              aria-describedby={`${stop.id}-save`}
              placeholder="Mẹo đường đi, thời điểm phù hợp…"
            />
          </label>
        ) : (
          stop.notes && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{stop.notes}</p>
        )}
        <p id={`${stop.id}-save`} role="status" aria-live="polite" className={`mt-2 text-[0.6875rem] ${status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
          {status === "saving" ? "Đang lưu ghi chú…" : status === "failed" ? "Không thể lưu. Chỉnh sửa vẫn được giữ ở đây; hãy thử lại hoặc tải lại." : "Đã lưu"}
        </p>
        {editable && (
          <div className="mt-2 flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
            {controls}
          </div>
        )}
      </div>
    </li>
  );
}
