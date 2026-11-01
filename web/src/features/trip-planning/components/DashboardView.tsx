"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, CalendarDays, Clock, Compass, Map, Route, Users, type LucideIcon } from "lucide-react";
import FeedbackState from "@/components/ui/FeedbackState";
import { Skeleton } from "@/components/ui/skeleton";
import { selectTrips, todayIso } from "@/features/trip-planning/api/trip-list-model";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { useTripList } from "@/features/trip-planning/hooks/useTripList";
import TripCollection, { EmptyTrips } from "./TripCollection";
import { coverFor, dayAndMonth, daysUntilStart, roleText, tripCountdown, tripDays, tripProgress } from "./trip-display";

/** Dashboard: the trip to focus on, headline numbers, then the full collection and a side rail. */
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
      <h1 className="sr-only">Tổng quan hành trình</h1>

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
        <div className="grid min-w-0 items-start gap-[var(--space-section)] xl:grid-cols-[minmax(0,1fr)_minmax(17rem,22rem)]">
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

function Spotlight({ trip, today }: { trip: TripListItem; today: string }) {
  const ongoing = trip.status === "ONGOING";
  const progress = tripProgress(trip, today);
  const start = dayAndMonth(trip.startDate);
  const end = dayAndMonth(trip.endDate);
  const until = daysUntilStart(trip, today);

  return (
    <section
      aria-label="Hành trình nổi bật"
      style={{ backgroundImage: coverFor(trip.id) }}
      className="relative isolate flex min-h-[clamp(19rem,38vw,30rem)] flex-col justify-between gap-6 overflow-hidden rounded-3xl p-[clamp(0.875rem,0.5rem+1.6vw,1.75rem)] shadow-card"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${ongoing ? "bg-brand" : "bg-white/70"}`} />
          {ongoing ? "Đang trên đường" : "Sắp tới"} · {tripCountdown(trip, today)}
        </span>
        <Link
          href={`/planner/${trip.id}`}
          aria-label={`Mở hành trình ${trip.title}`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/65"
        >
          <ArrowUpRight className="size-5" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <h2 className="line-clamp-2 break-words text-[clamp(2rem,1rem+4.2vw,4.25rem)] font-extrabold leading-[1.12] tracking-tight text-white">
          {trip.title}
        </h2>

        <dl className="grid grid-cols-2 gap-x-2 gap-y-4 rounded-2xl bg-card/90 p-4 text-card-foreground backdrop-blur lg:grid-cols-4 lg:gap-0 lg:p-5">
          <PassCell label="Vai trò">
            <span className="text-sm font-semibold">{roleText(trip)}</span>
          </PassCell>
          <PassCell label="Ngày đi" className="col-span-2 md:col-span-1">
            <span className="flex items-baseline justify-center gap-2 whitespace-nowrap tabular-nums">
              <span className="text-2xl font-bold">{start.day}</span>
              <span className="text-xs text-muted-foreground">{start.month}</span>
              <span aria-hidden="true" className="text-muted-foreground">→</span>
              <span className="text-2xl font-bold">{end.day}</span>
              <span className="text-xs text-muted-foreground">{end.month}</span>
            </span>
          </PassCell>
          <PassCell label={ongoing ? "Tiến độ" : "Khởi hành sau"}>
            {ongoing ? (
              <span className="flex w-full max-w-40 items-center gap-2">
                <span
                  role="progressbar"
                  aria-label="Tiến độ chuyến đi"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"
                >
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
                </span>
                <span className="text-sm font-bold tabular-nums">{progress}%</span>
              </span>
            ) : (
              <span className="text-2xl font-bold tabular-nums">
                {until} <span className="text-xs font-medium text-muted-foreground">ngày</span>
              </span>
            )}
          </PassCell>
          <PassCell label="Thời lượng">
            <span className="text-2xl font-bold tabular-nums">
              {tripDays(trip)} <span className="text-xs font-medium text-muted-foreground">ngày</span>
            </span>
          </PassCell>
        </dl>
      </div>
    </section>
  );
}

function PassCell({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col items-center justify-center gap-2 text-center lg:border-l lg:border-dashed lg:first:border-l-0 ${className}`}>
      <dt className="eyebrow">{label}</dt>
      <dd className="flex min-h-8 w-full items-center justify-center">{children}</dd>
    </div>
  );
}

function Stats({ trips, today }: { trips: readonly TripListItem[]; today: string }) {
  const active = trips.filter((trip) => trip.status === "ONGOING").length;
  const upcoming = trips.filter((trip) => trip.status === "PLANNING" && trip.endDate >= today).length;
  const done = trips.filter((trip) => trip.status === "COMPLETED").length;
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);

  return (
    <section aria-label="Tổng quan hành trình" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard dark icon={Route} label="Đang trên đường" value={active} hint={`${upcoming} chuyến sắp khởi hành`} />
      <StatCard icon={Map} tone="bg-teal-soft text-teal" label="Tổng hành trình" value={trips.length} hint={`${done} đã hoàn thành`} />
      <StatCard icon={CalendarDays} tone="bg-brand-soft text-brand-ink" label="Tổng số ngày" value={totalDays} unit="ngày" hint="trên mọi hành trình" />
      <StatCard icon={CalendarCheck} tone="bg-info-soft text-info" label="Sắp khởi hành" value={upcoming} hint="hành trình phía trước" />
    </section>
  );
}

function StatCard({ label, value, unit, hint, dark, icon: Icon, tone }: { label: string; value: number; unit?: string; hint: string; dark?: boolean; icon: LucideIcon; tone?: string }) {
  return (
    <div
      className={`flex min-w-0 flex-col justify-between gap-6 rounded-3xl border p-4 shadow-card sm:p-5 ${
        dark ? "border-transparent bg-foreground text-background" : "bg-card"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`eyebrow ${dark ? "!text-background/70" : ""}`}>{label}</p>
        <span className={`grid size-9 shrink-0 place-items-center rounded-full ${dark ? "bg-background/15 text-background" : tone}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div>
        <p className="text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] font-bold leading-none tabular-nums">
          {value}
          {unit && <span className={`ml-1.5 text-sm font-medium ${dark ? "text-background/70" : "text-muted-foreground"}`}>{unit}</span>}
        </p>
        <p className={`mt-2 text-xs ${dark ? "text-background/70" : "text-muted-foreground"}`}>{hint}</p>
      </div>
    </div>
  );
}

function QuickLinks() {
  const links = [
    { href: "/explore", label: "Khám phá điểm đến", icon: Compass },
    { href: "/feed", label: "Cộng đồng phượt thủ", icon: Users },
    { href: "/profile/collections", label: "Bộ sưu tập của bạn", icon: Map },
  ];
  return (
    <section className="surface rounded-3xl p-5">
      <h2 className="eyebrow mb-3">Lối tắt</h2>
      <ul className="flex flex-col gap-1">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center gap-3 rounded-2xl px-2 text-sm font-medium transition-colors hover:bg-accent"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary">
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
    <section className="surface rounded-3xl p-5" aria-label="Giờ các nơi">
      <h2 className="eyebrow mb-3 flex items-center gap-2">
        <Clock className="size-3.5" aria-hidden="true" />
        Giờ các nơi
      </h2>
      <ul className="flex flex-col">
        {zones.map(({ city, zone, offset }) => (
          <li key={zone} className="flex min-h-14 items-center gap-3 border-b border-dashed py-2 last:border-b-0">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold">
              {city[0]}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{city}</span>
              <span className="block text-xs text-muted-foreground">{offset}</span>
            </span>
            <span className="text-xl font-bold tabular-nums" suppressHydrationWarning>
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
      <Skeleton className="min-h-[clamp(19rem,38vw,30rem)] rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-3xl" />
        ))}
      </div>
      <div className="auto-grid">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="aspect-[4/3] rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
