"use client";

import dynamic from "next/dynamic";
import { Map as MapIcon } from "lucide-react";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

const RouteMap = dynamic(() => import("../RouteMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-64 animate-pulse rounded-2xl bg-muted p-6 text-sm text-muted-foreground">Đang tải bản đồ…</div>,
});

type Day = TripDetail["days"][number];

/** Sticky right column of the planner: Leaflet route for the day plus the selected-stop card. */
export default function MapPanel({ day, selectedStopId }: { day: Day; selectedStopId?: string }) {
  const selected = day.stops.find((stop) => stop.id === selectedStopId) ?? day.stops[0];
  return (
    <section aria-labelledby="map-title" className="min-w-0 xl:sticky xl:top-5 xl:col-span-5">
      <div className="glass flex h-[min(44rem,calc(100dvh-8rem))] min-h-96 flex-col gap-3 overflow-hidden p-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 id="map-title" className="flex items-center gap-2 text-xs font-bold">
            <MapIcon className="size-4 text-primary" aria-hidden="true" /> Bản đồ ngày {day.dayIndex}
          </h2>
          <span className="rounded-lg bg-foreground/85 px-2.5 py-1 font-mono text-[0.6875rem] text-background">{day.stops.length} điểm</span>
        </div>
        <div className="min-h-0 flex-1">
          <RouteMap stops={day.stops} />
        </div>
        {selected && (
          <div className="space-y-1.5 rounded-2xl border bg-card/95 p-3.5 text-xs shadow-sm">
            <span className="inline-block rounded-lg border border-primary/20 bg-primary-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-primary-ink">
              Điểm dừng đang chọn · #{selected.stopIndex}
            </span>
            <p className="text-sm font-bold">{selected.name}</p>
            <p className="text-muted-foreground">{selected.address}</p>
            <p className="font-mono text-[0.6875rem] text-muted-foreground/80">
              {selected.latitude.toFixed(4)}° N, {selected.longitude.toFixed(4)}° E
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
