"use client";

import dynamic from "next/dynamic";
import { LocateFixed } from "lucide-react";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

const RouteMap = dynamic(() => import("../RouteMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-64 animate-pulse rounded-2xl bg-muted p-6 text-sm text-muted-foreground">Đang tải bản đồ…</div>,
});

/** Large sticky map beside the check-in list. */
export default function RoadMapPanel({ stops, dayIndex }: { stops: TripDetail["days"][number]["stops"]; dayIndex: number }) {
  return (
    <section aria-label="Bản đồ lộ trình" className="min-w-0 xl:sticky xl:top-5 xl:col-span-7">
      <div className="glass flex h-[min(46rem,calc(100dvh-8rem))] min-h-96 flex-col gap-3 overflow-hidden p-3">
        <div className="flex items-center gap-2 px-1 text-xs font-bold">
          <LocateFixed className="size-4 text-primary" aria-hidden="true" />
          Bản đồ ngày {dayIndex}
        </div>
        <div className="min-h-0 flex-1">
          <RouteMap stops={stops} />
        </div>
      </div>
    </section>
  );
}
