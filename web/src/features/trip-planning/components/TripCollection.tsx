"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { TRIP_PAGE_SIZE, selectTrips, todayIso, type SortOrder, type StatusFilter } from "@/features/trip-planning/api/trip-list-model";
import NewTripCard from "./collection/NewTripCard";
import TripCard from "./collection/TripCard";
import TripFilters from "./collection/TripFilters";

export { default as EmptyTrips } from "./collection/EmptyTrips";

/** Search, status segments, sort and a paged card grid over an already-loaded trip list. */
export default function TripCollection({ trips, title = "Hành trình của bạn" }: { trips: readonly TripListItem[]; title?: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<SortOrder>("NEAREST");
  const [page, setPage] = useState({ key: "", size: TRIP_PAGE_SIZE });

  const today = todayIso();
  const filtered = useMemo(() => selectTrips(trips, { status, query, sort, today }), [trips, status, query, sort, today]);

  const pageKey = `${status}|${query}|${sort}`;
  const pageSize = page.key === pageKey ? page.size : TRIP_PAGE_SIZE;
  const visible = filtered.slice(0, pageSize);
  const clear = () => {
    setQuery("");
    setStatus("ALL");
  };

  return (
    <section aria-labelledby="trip-list-title" className="flex min-w-0 flex-col gap-4">
      <TripFilters
        title={title}
        trips={trips}
        query={query}
        status={status}
        sort={sort}
        onQuery={setQuery}
        onStatus={setStatus}
        onSort={() => setSort((value) => (value === "NEAREST" ? "NEWEST" : "NEAREST"))}
      />

      {/* Keeps the page from shrinking when a filter returns few cards, so the controls above never jump. */}
      <div className="flex min-h-[calc(100dvh-8rem)] flex-col gap-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
            <Search className="size-6 text-muted-foreground" aria-hidden="true" />
            <h3 className="font-semibold">Không tìm thấy hành trình phù hợp</h3>
            <p className="max-w-sm text-sm text-muted-foreground">Thử đổi từ khóa hoặc bỏ bộ lọc để xem tất cả hành trình.</p>
            <Button type="button" variant="outline" onClick={clear}>
              Xóa bộ lọc
            </Button>
          </div>
        ) : (
          <>
            <ul className="auto-grid">
              {visible.map((trip) => (
                <li key={trip.id} className="min-w-0">
                  <TripCard trip={trip} today={today} />
                </li>
              ))}
              <li className="min-w-0">
                <NewTripCard />
              </li>
            </ul>
            {filtered.length > visible.length && (
              <div className="flex justify-center">
                <Button type="button" variant="outline" onClick={() => setPage({ key: pageKey, size: pageSize + TRIP_PAGE_SIZE })}>
                  Xem thêm hành trình
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
