"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownUp, Plane, Plus, Search, X } from "lucide-react";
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
  coverFor,
  dayAndMonth,
  formatDateRange,
  statusLabels,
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

/** Search, status segments, sort and a paged card grid over an already-loaded trip list. */
export default function TripCollection({ trips, title = "Hành trình của bạn" }: { trips: readonly TripListItem[]; title?: string }) {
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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 id="trip-list-title" className="text-sm font-bold">{title}</h2>
        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="relative min-w-0 sm:w-56">
            <span className="sr-only">Tìm hành trình</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm hành trình"
              className="rounded-xl bg-muted pl-10 pr-9 shadow-none"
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
            variant="ghost"
            className="justify-start bg-muted sm:justify-center"
            onClick={() => setSort((value) => (value === "NEAREST" ? "NEWEST" : "NEAREST"))}
            aria-label={`Sắp xếp: ${sortLabels[sort]}. Nhấn để đổi`}
          >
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
                onClick={() => setStatus(item.id)}
                className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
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

      {/* Keeps the page from shrinking when a filter returns few cards, so the controls above never jump. */}
      <div className="flex min-h-[calc(100dvh-8rem)] flex-col gap-4">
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

function TripCard({ trip, today }: { trip: TripListItem; today: string }) {
  const start = dayAndMonth(trip.startDate);

  return (
    <Link
      href={`/planner/${trip.id}`}
      className="group glass flex h-full min-w-0 flex-col overflow-hidden transition-all hover:border-primary/40 hover:shadow-float focus-visible:shadow-float"
    >
      <div className="relative aspect-[4/3]" style={{ backgroundImage: coverFor(trip.id) }}>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-[0.6875rem] font-bold text-slate-900">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${trip.status === "ONGOING" ? "bg-emerald-500" : "bg-sky-500"}`}
          />
          {trip.status === "PLANNING" || trip.status === "ONGOING" ? tripCountdown(trip, today) : statusLabels[trip.status]}
        </span>
        <h3 className="absolute inset-x-4 bottom-3 line-clamp-2 break-words text-xl font-bold leading-tight text-white">
          {trip.title}
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="truncate text-center text-xs text-muted-foreground">{formatDateRange(trip.startDate, trip.endDate)}</p>
        <dl className="mt-auto grid grid-cols-3 gap-2 border-t pt-3 text-center">
          <Stat label="Ngày" value={String(tripDays(trip))} />
          <Stat label="Khởi hành" value={`${start.day} ${start.month}`} />
          <Stat label="Vai trò" value={trip.role === "OWNER" ? "Chủ" : trip.permission === "EDIT" ? "Sửa" : "Xem"} />
        </dl>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dd className="truncate text-base font-bold tabular-nums">{value}</dd>
      <dt className="eyebrow mt-1.5 truncate">{label}</dt>
    </div>
  );
}

function NewTripCard() {
  return (
    <Link
      href="/planner/new"
      className="flex h-full min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-card/60 p-6 text-center text-muted-foreground transition-all hover:bg-card hover:text-foreground"
    >
      <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Plus className="size-5" aria-hidden="true" />
      </span>
      <span className="font-semibold text-foreground">Hành trình mới</span>
      <span className="text-sm">Lên kế hoạch một chuyến đi từ đầu</span>
    </Link>
  );
}

export function EmptyTrips() {
  return (
    <section className="glass flex flex-col items-center gap-3 px-6 py-[clamp(2.5rem,7vw,4.5rem)] text-center">
      <span className="grid size-14 place-items-center rounded-2xl border border-primary/20 bg-primary-soft text-primary">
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
