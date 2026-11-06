"use client";

import { ArrowDownUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { countByStatus, type SortOrder, type StatusFilter } from "@/features/trip-planning/api/trip-list-model";

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "ONGOING", label: "Đang đi" },
  { id: "PLANNING", label: "Sắp tới" },
  { id: "COMPLETED", label: "Đã xong" },
  { id: "CANCELLED", label: "Đã hủy" },
];

const sortLabels: Record<SortOrder, string> = { NEAREST: "Gần nhất", NEWEST: "Mới nhất" };

/** Title, search box, sort toggle and status pills for the trip collection. */
export default function TripFilters({
  title,
  trips,
  query,
  status,
  sort,
  onQuery,
  onStatus,
  onSort,
}: {
  title: string;
  trips: readonly TripListItem[];
  query: string;
  status: StatusFilter;
  sort: SortOrder;
  onQuery: (value: string) => void;
  onStatus: (value: StatusFilter) => void;
  onSort: () => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 id="trip-list-title" className="text-sm font-bold">
          {title}
        </h2>
        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="relative min-w-0 sm:w-56">
            <span className="sr-only">Tìm hành trình</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Tìm hành trình" className="rounded-xl bg-muted pl-10 pr-9 shadow-none" />
            {query && (
              <button
                type="button"
                onClick={() => onQuery("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </label>
          <Button type="button" variant="ghost" className="justify-start bg-muted sm:justify-center" onClick={onSort} aria-label={`Sắp xếp: ${sortLabels[sort]}. Nhấn để đổi`}>
            <ArrowDownUp className="size-4" aria-hidden="true" />
            {sortLabels[sort]}
          </Button>
        </div>
      </div>

      <div role="group" aria-label="Lọc hành trình" className="scroll-x -mx-1 px-1 pb-1">
        <div className="inline-flex gap-1 rounded-xl border bg-muted p-1">
          {statusFilters.map((item) => {
            const active = status === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onStatus(item.id)}
                className={`inline-flex min-h-11 sm:min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? "bg-card font-bold text-primary-ink shadow-xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
                <span className="text-xs text-muted-foreground">{countByStatus(trips, item.id)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
