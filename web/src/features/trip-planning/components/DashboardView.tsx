"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowRight, CalendarCheck, CalendarDays, Clock, Compass, Map, Plus, Route, Users } from "lucide-react";
import FeedbackState from "@/components/ui/FeedbackState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { selectTrips, todayIso } from "@/features/trip-planning/api/trip-list-model";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { useTripList } from "@/features/trip-planning/hooks/useTripList";
import TripCollection, { EmptyTrips } from "./TripCollection";
import { formatDate, roleText, statusLabels, tripCountdown, tripDays, tripProgress } from "./trip-display";

/** Dashboard: greeting, headline numbers, the trip to focus on now, then the full collection. */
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
    <div className="page-container page-stack py-[var(--space-section)]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary-ink">Bản đồ hành trình</p>
          <h1 className="text-display mt-1">Chào mừng trở lại, cùng đi tiếp nhé.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Lịch trình, những điểm dừng và người đồng hành của bạn đều ở đây.
          </p>
        </div>
        <Button asChild size="lg" className="w-full shrink-0 sm:w-auto">
          <Link href="/planner/new">
            <Plus aria-hidden="true" />
            Tạo hành trình
          </Link>
        </Button>
      </header>

      {state.kind === "loading" && <DashboardSkeleton />}

      {state.kind === "error" && (
        <FeedbackState
          kind="error"
          title="Không tải được hành trình"
          description={state.message}
          actionLabel="Thử lại"
          onAction={reload}
        />
      )}

      {state.kind === "content" && state.trips.length === 0 && <EmptyTrips />}

      {trips && trips.length > 0 && (
        <div className="grid min-w-0 gap-[var(--space-section)] xl:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
          <div className="page-stack min-w-0">
            <Stats trips={trips} today={today} />
            {spotlight && <Spotlight trip={spotlight} today={today} />}
            <TripCollection trips={trips} />
          </div>
          <aside aria-label="Công cụ hành trình" className="page-stack min-w-0 xl:self-start">
            <QuickLinks />
            <WorldClock />
          </aside>
        </div>
      )}
    </div>
  );
}

function Stats({ trips, today }: { trips: readonly TripListItem[]; today: string }) {
  const active = trips.filter((trip) => trip.status === "ONGOING").length;
  const upcoming = trips.filter((trip) => trip.status === "PLANNING" && trip.endDate >= today).length;
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);

  const items = [
    { label: "Tổng hành trình", value: trips.length, icon: Map },
    { label: "Đang trên đường", value: active, icon: Route },
    { label: "Sắp khởi hành", value: upcoming, icon: CalendarCheck },
    { label: "Tổng số ngày đi", value: totalDays, icon: CalendarDays },
  ];

  return (
    <section aria-label="Tổng quan hành trình" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon }) => (
        <div key={label} className="surface flex min-w-0 items-center gap-3 p-3 sm:p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-ink">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-none tabular-nums">{value}</p>
            <p className="mt-1.5 text-xs leading-snug text-muted-foreground">{label}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Spotlight({ trip, today }: { trip: TripListItem; today: string }) {
  const ongoing = trip.status === "ONGOING";
  const progress = tripProgress(trip, today);

  return (
    <section
      aria-label="Hành trình nổi bật"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.74_0.15_50)] p-[clamp(1.25rem,0.8rem+2vw,2rem)] text-primary-foreground shadow-card"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/25 blur-2xl"
      />
      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-primary-foreground/15 text-primary-foreground">
            {ongoing ? "Đang khám phá" : "Hành trình sắp tới"}
          </Badge>
          <span className="text-sm font-medium opacity-90">{tripCountdown(trip, today)}</span>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-sm opacity-80">Hành trình nổi bật</p>
            <h2 className="text-display mt-1 line-clamp-2 break-words">{trip.title}</h2>
          </div>
          <Button asChild size="lg" variant="secondary" className="w-full shrink-0 md:w-auto">
            <Link href={`/planner/${trip.id}`}>
              Mở hành trình
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {ongoing && (
          <div>
            <div
              role="progressbar"
              aria-label="Tiến độ chuyến đi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 overflow-hidden rounded-full bg-primary-foreground/20"
            >
              <div className="h-full rounded-full bg-primary-foreground" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {[
            ["Khởi hành", formatDate(trip.startDate)],
            ["Thời lượng", `${tripDays(trip)} ngày`],
            ["Trạng thái", statusLabels[trip.status]],
            ["Vai trò", roleText(trip)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-xl bg-primary-foreground/10 px-3 py-2.5">
              <dt className="text-xs opacity-75">{label}</dt>
              <dd className="mt-0.5 truncate text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function QuickLinks() {
  const links = [
    { href: "/explore", label: "Khám phá điểm đến", icon: Compass },
    { href: "/feed", label: "Cộng đồng phượt thủ", icon: Users },
    { href: "/profile/collections", label: "Bộ sưu tập của bạn", icon: Map },
  ];
  return (
    <section className="surface p-4">
      <h2 className="mb-2 px-1 text-sm font-semibold">Lối tắt</h2>
      <ul className="flex flex-col gap-1">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-sm transition-colors hover:bg-accent"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const zones = [
  { city: "Sài Gòn", zone: "Asia/Ho_Chi_Minh", offset: "GMT+7" },
  { city: "Tokyo", zone: "Asia/Tokyo", offset: "GMT+9" },
  { city: "London", zone: "Europe/London", offset: "GMT+0/+1" },
  { city: "New York", zone: "America/New_York", offset: "GMT-5/-4" },
];

// One shared 30s ticker; the server snapshot is 0 so markup matches before hydration.
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}
const clockNow = () => Math.floor(Date.now() / 30_000) * 30_000;

function WorldClock() {
  const now = useSyncExternalStore(subscribeClock, clockNow, () => 0);

  return (
    <section className="surface p-4" aria-label="Giờ các nơi">
      <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold">
        <Clock className="size-4" aria-hidden="true" />
        Giờ các nơi
      </h2>
      <ul className="flex flex-col gap-1">
        {zones.map(({ city, zone, offset }) => (
          <li key={zone} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-2">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{city}</span>
              <span className="block text-xs text-muted-foreground">{offset}</span>
            </span>
            <span className="text-lg font-semibold tabular-nums" suppressHydrationWarning>
              {now
                ? new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }).format(now)
                : "--:--"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="page-stack" aria-busy="true" aria-label="Đang tải hành trình">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[4.5rem] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-2xl" />
      <div className="auto-grid">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
