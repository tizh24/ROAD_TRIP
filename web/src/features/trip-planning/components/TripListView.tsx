"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import FeedbackState from "@/components/ui/FeedbackState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTripList } from "@/features/trip-planning/hooks/useTripList";
import TripCollection, { EmptyTrips } from "./TripCollection";

/** /trips: the full list of trips, with search, filters and sorting. */
export default function TripListView() {
  const { state, reload } = useTripList();

  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="glass flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-title">Chuyến đi của bạn</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tìm, lọc và mở lại mọi hành trình bạn tham gia.</p>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/planner/new">
            <Plus aria-hidden="true" />
            Tạo hành trình
          </Link>
        </Button>
      </header>

      {state.kind === "loading" && (
        <div className="auto-grid" aria-busy="true" aria-label="Đang tải hành trình">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
          ))}
        </div>
      )}
      {state.kind === "error" && (
        <FeedbackState kind="error" title="Không tải được hành trình" description={state.message} actionLabel="Thử lại" onAction={reload} />
      )}
      {state.kind === "content" && state.trips.length === 0 && <EmptyTrips />}
      {state.kind === "content" && state.trips.length > 0 && <TripCollection trips={state.trips} title="Tất cả hành trình" />}
    </div>
  );
}
