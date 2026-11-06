"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Globe,
  Layers,
  Map,
  Navigation,
  Plus,
  Route,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import FeedbackState from "@/components/ui/FeedbackState";
import { Skeleton } from "@/components/ui/skeleton";
import { selectTrips, todayIso } from "@/features/trip-planning/api/trip-list-model";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { useTripList } from "@/features/trip-planning/hooks/useTripList";
import TripCollection, { EmptyTrips } from "./TripCollection";
import {
  coverFor,
  daysUntilStart,
  formatDateRange,
  roleText,
  statusLabels,
  tripCountdown,
  tripDays,
  tripProgress,
} from "./trip-display";

/** Dashboard: greeting bar, the trip to focus on, headline numbers, the collection and a side rail. */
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
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <GreetingBar />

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

function GreetingBar() {
  return (
    <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-semibold text-primary-ink">
          <Compass className="size-3.5" aria-hidden="true" />
          Không gian điều hành chuyến đi
        </p>
        <h1 className="text-title mt-0.5">Tổng quan hành trình</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button asChild variant="secondary">
          <Link href="/explore">Khám phá cung đường</Link>
        </Button>
        <Button asChild>
          <Link href="/planner/new">
            <Plus aria-hidden="true" />
            Tạo chuyến mới
          </Link>
        </Button>
      </div>
    </header>
  );
}

/** Spotlight trip: cover with countdown on the left, facts, progress and quick actions on the right. */
function Spotlight({ trip, today }: { trip: TripListItem; today: string }) {
  const ongoing = trip.status === "ONGOING";
  const progress = tripProgress(trip, today);
  const until = daysUntilStart(trip, today);

  return (
    <section aria-label="Hành trình nổi bật" className="glass grid min-w-0 overflow-hidden md:grid-cols-12">
      <div className="relative isolate min-h-60 md:col-span-5" style={{ backgroundImage: coverFor(trip.id) }}>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-xl border border-white bg-white/90 px-3 py-1.5 text-slate-900 shadow-sm backdrop-blur-md">
          <Clock className="size-4 text-sky-600" aria-hidden="true" />
          <div>
            <p className="text-[0.625rem] leading-none font-bold tracking-wider text-slate-500 uppercase">
              {ongoing ? "Đang đi" : "Đếm ngược"}
            </p>
            <p className="text-xs font-bold text-sky-700">{tripCountdown(trip, today)}</p>
          </div>
        </div>
        <div className="absolute inset-x-3.5 bottom-3.5 text-white">
          <span className="rounded-lg bg-sky-500/80 px-2 py-0.5 text-[0.625rem] font-semibold">Hành trình nổi bật</span>
          <p className="mt-1 text-xs font-medium text-slate-200">{formatDateRange(trip.startDate, trip.endDate)}</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-4 p-5 md:col-span-7">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-ink">
              {tripDays(trip)} ngày · {roleText(trip)}
            </span>
            <span className="text-xs font-bold text-muted-foreground">{statusLabels[trip.status]}</span>
          </div>
          <h2 className="line-clamp-2 break-words text-lg font-bold leading-snug">{trip.title}</h2>
        </div>

        <div className="space-y-2 rounded-xl border bg-muted/60 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">{ongoing ? "Tiến độ chuyến đi" : "Khởi hành sau"}</span>
            <span className="font-bold text-primary-ink tabular-nums">{ongoing ? `${progress}%` : `${until} ngày`}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Tiến độ chuyến đi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ongoing ? progress : 0}
            className="h-2 w-full overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500"
              style={{ width: `${ongoing ? progress : 0}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button asChild variant="outline" className="border-teal/30 bg-teal-soft text-teal hover:bg-teal-soft/70">
            <Link href={`/road/${trip.id}`}>
              <Navigation aria-hidden="true" />
              Chế độ đi đường
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/planner/${trip.id}`} aria-label={`Mở hành trình ${trip.title}`}>
              Mở lịch trình
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Stats({ trips, today }: { trips: readonly TripListItem[]; today: string }) {
  const active = trips.filter((trip) => trip.status === "ONGOING").length;
  const upcoming = trips.filter((trip) => trip.status === "PLANNING" && trip.endDate >= today).length;
  const done = trips.filter((trip) => trip.status === "COMPLETED").length;
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);

  return (
    <section aria-label="Số liệu hành trình" className="grid gap-4 sm:grid-cols-3">
      <StatCard
        icon={Route}
        tone="bg-primary-soft text-primary border-primary/20"
        label="Tổng hành trình"
        value={trips.length}
        hint={`${active} đang đi · ${upcoming} sắp khởi hành`}
      />
      <StatCard
        icon={CheckCircle2}
        tone="bg-teal-soft text-teal border-teal/20"
        label="Đã hoàn thành"
        value={done}
        hint="hành trình đã khép lại"
      />
      <StatCard
        icon={CalendarDays}
        tone="bg-warning-soft text-warning border-warning/20"
        label="Tổng số ngày"
        value={totalDays}
        unit="ngày"
        hint="trên mọi hành trình"
      />
    </section>
  );
}

function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  unit?: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="glass flex min-w-0 items-center gap-3.5 p-4">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl border ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold tabular-nums">
          {value}
          {unit && <span className="ml-1.5 text-sm font-medium text-muted-foreground">{unit}</span>}
        </p>
        <p className="truncate text-[0.6875rem] text-muted-foreground/80">{hint}</p>
      </div>
    </div>
  );
}

function QuickLinks() {
  const links = [
    { href: "/explore", label: "Khám phá điểm đến", sub: "Lịch trình công khai", icon: Compass, tone: "text-primary bg-primary-soft border-primary/20" },
    { href: "/feed", label: "Cộng đồng phượt thủ", sub: "Bài viết & lịch trình", icon: Users, tone: "text-teal bg-teal-soft border-teal/20" },
    { href: "/travel-book", label: "Sổ tay du lịch", sub: "Đặt in sách hành trình", icon: BookOpen, tone: "text-warning bg-warning-soft border-warning/20" },
    { href: "/profile/collections", label: "Bộ sưu tập của bạn", sub: "Lịch trình đã lưu", icon: Map, tone: "text-foreground bg-muted border-border" },
  ];
  return (
    <section className="glass space-y-3 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-wider text-foreground/80 uppercase">Lối tắt nhanh</h2>
        <Layers className="size-4 text-primary" aria-hidden="true" />
      </div>
      <ul className="space-y-2">
        {links.map(({ href, label, sub, icon: Icon, tone }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/60 p-3 text-left transition-all hover:border-primary/40 hover:bg-primary-soft/60"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg border ${tone}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold">{label}</span>
                  <span className="block truncate text-[0.625rem] text-muted-foreground">{sub}</span>
                </span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const zones = [
  { city: "Sài Gòn / Hà Nội", zone: "Asia/Ho_Chi_Minh", offset: "GMT+7 · Giờ chuẩn đoàn xe" },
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
    <section className="glass space-y-3.5 p-5" aria-label="Giờ các nơi">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-foreground/80 uppercase">
          <Globe className="size-4 text-primary" aria-hidden="true" />
          Giờ các nơi
        </h2>
        <span className="rounded-lg bg-teal-soft px-2 py-0.5 text-[0.625rem] font-semibold text-teal">Đồng bộ</span>
      </div>
      <ul className="space-y-2.5">
        {zones.map(({ city, zone, offset }, index) => (
          <li
            key={zone}
            className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
              index === 0 ? "border-primary/30 bg-primary-soft/70" : "border-border/60 bg-muted/60"
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold">{city}</span>
              <span className="block truncate text-[0.625rem] text-muted-foreground">{offset}</span>
            </span>
            <span className="font-mono text-sm font-bold text-primary-ink tabular-nums" suppressHydrationWarning>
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
      <Skeleton className="min-h-60 rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="auto-grid">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
