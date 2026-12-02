"use client";

import { useMemo } from "react";
import FeedbackState from "@/components/ui/FeedbackState";
import { selectTrips, todayIso } from "@/features/trip-planning/api/trip-list-model";
import { useTripList } from "@/features/trip-planning/hooks/useTripList";
import TripCollection, { EmptyTrips } from "./TripCollection";
import DashboardSkeleton from "./dashboard/DashboardSkeleton";
import GreetingBar from "./dashboard/GreetingBar";
import QuickLinks from "./dashboard/QuickLinks";
import Spotlight from "./dashboard/Spotlight";
import Stats from "./dashboard/Stats";
import WorldClock from "./dashboard/WorldClock";

/** /dashboard: composes the greeting bar, spotlight, stats, collection and the side rail. */
export default function DashboardView() {
  const { state, reload } = useTripList();
  const trips = state.kind === "content" ? state.trips : null;
  const today = todayIso();

  const spotlight = useMemo(
    () =>
      trips
        ? selectTrips(trips, { status: "ALL", query: "", sort: "NEAREST", today }).find(
            (trip) => trip.status === "ONGOING" || trip.status === "PLANNING",
          )
        : undefined,
    [trips, today],
  );

  return (
    <div className="page-stack flex-1 px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0 [&>*:last-child]:flex-1">
      <GreetingBar />

      {state.kind === "loading" && <DashboardSkeleton />}

      {state.kind === "error" && (
        <FeedbackState kind="error" title="Không tải được hành trình" description={state.message} actionLabel="Thử lại" onAction={reload} />
      )}

      {state.kind === "content" && state.trips.length === 0 && <EmptyTrips />}

      {trips && trips.length > 0 && (
        <div className="grid min-w-0 items-start gap-[var(--space-section)] xl:grid-cols-[minmax(0,1fr)_minmax(17rem,19rem)]">
          <div className="page-stack min-w-0">
            {spotlight && <Spotlight trip={spotlight} today={today} />}
            <Stats trips={trips} today={today} />
            <TripCollection trips={trips} />
          </div>
          <aside aria-label="Công cụ hành trình" className="page-stack min-w-0">
            <WorldClock />
            <QuickLinks />
          </aside>
        </div>
      )}
    </div>
  );
}
