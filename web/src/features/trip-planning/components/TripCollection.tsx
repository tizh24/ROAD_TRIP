"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Plane, Plus, Search, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import {
  TRIP_PAGE_SIZE,
  countByStatus,
  selectTrips,
  todayIso,
  type SortOrder,
  type StatusFilter,
} from "@/features/trip-planning/api/trip-list-model";
import {
  coverGradients,
  formatDateRange,
  roleText,
  statusLabels,
  statusTone,
  tripCountdown,
  tripDays,
} from "./trip-display";

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "ONGOING", label: "Đang đi" },
  { id: "PLANNING", label: "Sắp tới" },
  { id: "COMPLETED", label: "Đã xong" },
  { id: "CANCELLED", label: "Đã hủy" },
];

const sortLabels: Record<SortOrder, string> = { NEAREST: "Gần nhất", NEWEST: "Mới nhất" };

/** Search, status filter, sort and paged card grid. Pure presentation over an already-loaded trip list. */
export default function TripCollection({ trips, title = "Các hành trình của bạn" }: { trips: readonly TripListItem[]; title?: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<SortOrder>("NEAREST");
  const [page, setPage] = useState({ key: "", size: TRIP_PAGE_SIZE });

  const today = todayIso();
  const filtered = useMemo(
    () => selectTrips(trips, { status, query, sort, today }),
    [trips, status, query, sort, today],
  );

  const pageKey = `${status}|${query}|${sort}`;
  const pageSize = page.key === pageKey ? page.size : TRIP_PAGE_SIZE;
  const visible = filtered.slice(0, pageSize);
  const clear = () => {
    setQuery("");
    setStatus("ALL");
  };

  return (
    <section aria-labelledby="trip-list-title" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="trip-list-title" className="text-title flex items-center gap-2 whitespace-nowrap">
          {title}
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
            {filtered.length}
          </span>
        </h2>
        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="relative min-w-0 sm:w-56 xl:w-64">
            <span className="sr-only">Tìm hành trình</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm hành trình"
              className="pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </label>
          <Button
            type="button"
            variant="outline"
            onClick={() => setSort((value) => (value === "NEAREST" ? "NEWEST" : "NEAREST"))}
            aria-label={`Sắp xếp: ${sortLabels[sort]}. Nhấn để đổi`}
          >
            Sắp xếp: {sortLabels[sort]}
          </Button>
        </div>
      </div>

      <div role="group" aria-label="Lọc hành trình" className="scroll-x -mx-1 flex gap-2 px-1 pb-1">
        {statusFilters.map((item) => {
          const active = status === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStatus(item.id)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                active
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {item.label}
              <span className={`text-xs ${active ? "opacity-80" : "text-muted-foreground"}`}>{countByStatus(trips, item.id)}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
          <Search className="size-6 text-muted-foreground" aria-hidden="true" />
          <h3 className="font-semibold">Không tìm thấy hành trình phù hợp</h3>
          <p className="max-w-sm text-sm text-muted-foreground">Thử đổi từ khóa hoặc bỏ bộ lọc để xem tất cả hành trình.</p>
          <Button type="button" variant="outline" onClick={clear}>Xóa bộ lọc</Button>
        </div>
      ) : (
        <>
          <ul className="auto-grid">
            {visible.map((trip, index) => (
              <li key={trip.id} className="min-w-0">
                <TripCard trip={trip} index={index} today={today} />
              </li>
            ))}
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
    </section>
  );
}

function TripCard({ trip, index, today }: { trip: TripListItem; index: number; today: string }) {
  return (
    <Link
      href={`/planner/${trip.id}`}
      className="group surface flex h-full min-w-0 flex-col overflow-hidden transition-shadow hover:shadow-float focus-visible:shadow-float"
    >
      <div
        aria-hidden="true"
        className={`relative aspect-[16/7] bg-gradient-to-br ${coverGradients[index % coverGradients.length]}`}
      >
        <span className="absolute bottom-2 left-3 text-4xl font-bold text-white/60">{String(index + 1).padStart(2, "0")}</span>
        <Plane className="absolute right-3 top-3 size-5 text-white/70" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={statusTone[trip.status]}>{statusLabels[trip.status]}</Badge>
          <span className="text-xs text-muted-foreground">{tripCountdown(trip, today)}</span>
        </div>
        <h3 className="line-clamp-2 text-base font-semibold leading-snug">{trip.title}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{formatDateRange(trip.startDate, trip.endDate)}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1.5">
            <Users className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{tripDays(trip)} ngày · {roleText(trip)}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}

export function EmptyTrips() {
  return (
    <section className="surface flex flex-col items-center gap-3 px-6 py-[clamp(2.5rem,7vw,4.5rem)] text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary-ink">
        <Plane className="size-7" aria-hidden="true" />
      </span>
      <h2 className="text-title">Chưa có hành trình nào</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        Tạo lịch trình, thêm điểm dừng trên bản đồ và mời bạn đồng hành cho chuyến đi đầu tiên của bạn.
      </p>
      <Button asChild size="lg" className="mt-2">
        <Link href="/planner/new"><Plus aria-hidden="true" />Tạo hành trình</Link>
      </Button>
    </section>
  );
}
