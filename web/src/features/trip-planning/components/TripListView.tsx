"use client";

/*
 * Presentation adapted from TREK's dashboard composition (AGPL-3.0-only):
 * client/src/pages/DashboardPage.tsx and client/src/styles/dashboard.css.
 * This is a clean Next.js implementation bound only to ROAD_TRIP's existing
 * listTrips API and TripListItem model. See web/PROVENANCE.json.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowRightLeft, Bookmark, CalendarDays, Clock, MapPin, Plane, Plus, RefreshCw, Search, Users, X } from "lucide-react";
import FeedbackState from "@/components/ui/FeedbackState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { listTrips } from "@/features/trip-planning/api/trips";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";
import { TRIP_PAGE_SIZE, countByStatus, selectTrips, todayIso, type SortOrder, type StatusFilter } from "@/features/trip-planning/api/trip-list-model";

type State = { kind: "loading" } | { kind: "content"; trips: readonly TripListItem[] } | { kind: "error"; message: string };

const statusLabels: Record<TripListItem["status"], string> = {
  PLANNING: "Sắp tới", ONGOING: "Đang trên đường", COMPLETED: "Đã hoàn thành", CANCELLED: "Đã hủy",
};
const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "ALL", label: "Tất cả" }, { id: "ONGOING", label: "Đang đi" },
  { id: "PLANNING", label: "Sắp tới" }, { id: "COMPLETED", label: "Đã xong" },
];
const formatter = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

function formatDate(date: string) { return formatter.format(new Date(`${date}T00:00:00Z`)); }
function formatDateRange(startDate: string, endDate: string) { return `${formatDate(startDate)} – ${formatDate(endDate)}`; }
function tripDays(trip: TripListItem) {
  const days = Math.round((new Date(`${trip.endDate}T00:00:00Z`).getTime() - new Date(`${trip.startDate}T00:00:00Z`).getTime()) / 86_400_000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}
function tripMoment(trip: TripListItem) {
  if (trip.status === "ONGOING") return "Đang khám phá";
  if (trip.status === "COMPLETED") return "Ký ức hành trình";
  return "Hành trình sắp tới";
}
function roleText(trip: TripListItem) { return trip.role === "OWNER" ? "Chủ hành trình" : trip.permission === "EDIT" ? "Cùng chỉnh sửa" : "Khách xem"; }

/** Desktop dashboard composition: spotlight, pass, atlas statistics, and trip grid. */
export default function TripListView() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("NEAREST");
  const [pageState, setPageState] = useState({ key: "", size: TRIP_PAGE_SIZE });
  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try { setState({ kind: "content", trips: await listTrips() }); }
    catch (error) { setState({ kind: "error", message: error instanceof GatewayApiError ? error.message : "Không thể tải các chuyến đi lúc này." }); }
  }, []);
  useEffect(() => { queueMicrotask(() => void load()); }, [load]);

  const trips = state.kind === "content" ? state.trips : null;
  const filteredTrips = useMemo(() => trips ? selectTrips(trips, { status: statusFilter, query: searchQuery, sort: sortOrder, today: todayIso() }) : [], [trips, statusFilter, searchQuery, sortOrder]);
  const spotlight = useMemo(() => (trips ? selectTrips(trips, { status: "ALL", query: "", sort: "NEAREST", today: todayIso() }).find((trip) => trip.status !== "CANCELLED") : undefined), [trips]);
  const pageKey = `${statusFilter}|${searchQuery}|${sortOrder}`;
  const pageSize = pageState.key === pageKey ? pageState.size : TRIP_PAGE_SIZE;
  const visibleTrips = filteredTrips.slice(0, pageSize);
  const count = (filter: StatusFilter) => trips ? countByStatus(trips, filter) : 0;

  return (
    <div className="tripz-dashboard">
      <div className="tripz-dashboard__greeting">
        <div>
          <p className="tripz-dashboard__kicker"><span /> BẢN ĐỒ HÀNH TRÌNH</p>
          <h1>Chào mừng trở lại,<br /><em>cùng đi tiếp nhé.</em></h1>
          <p className="tripz-dashboard__intro">Lịch trình, những điểm dừng và người đồng hành của bạn đều ở đây.</p>
        </div>
        <Button asChild className="tripz-dashboard__create" size="lg"><Link href="/planner/new"><Plus aria-hidden="true" />Tạo hành trình</Link></Button>
      </div>
      <div className="tripz-dashboard__layout"><div className="tripz-dashboard__main">

      {state.kind === "loading" && <DashboardSkeleton />}
      {state.kind === "error" && <div className="mt-8"><FeedbackState kind="error" title="Không tải được hành trình" description={state.message} actionLabel="Thử lại" onAction={load} /></div>}
      {state.kind === "content" && state.trips.length === 0 && <EmptyTripState />}
      {spotlight && <Spotlight trip={spotlight} />}

      {trips && trips.length > 0 && <Atlas trips={trips} count={count} />}

      {state.kind === "content" && state.trips.length > 0 && (
        <section className="tripz-dashboard__collection" aria-labelledby="trip-list-title">
          <div className="tripz-dashboard__section-head">
            <div><p className="tripz-dashboard__eyebrow">Bộ sưu tập</p><h2 id="trip-list-title">Các hành trình của bạn <span>{filteredTrips.length}</span></h2></div>
            <div className="tripz-dashboard__tools">
              <label className="tripz-dashboard__search">
                <Search aria-hidden="true" /><span className="sr-only">Tìm hành trình</span>
                <Input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Tìm hành trình" />
                {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="Xóa tìm kiếm"><X aria-hidden="true" /></button>}
              </label>
              <Button type="button" variant="outline" onClick={() => setSortOrder((value) => value === "NEAREST" ? "NEWEST" : "NEAREST")}>{sortOrder === "NEAREST" ? "Khởi hành gần" : "Mới tạo"}</Button>
            </div>
          </div>
          <div className="tripz-dashboard__segments" role="group" aria-label="Lọc hành trình">
            {statusFilters.map((item) => <button key={item.id} type="button" onClick={() => setStatusFilter(item.id)} aria-pressed={statusFilter === item.id} className={statusFilter === item.id ? "is-active" : ""}>{item.label}<b>{count(item.id)}</b></button>)}
          </div>
          {filteredTrips.length === 0 ? <NoMatches onClear={() => { setSearchQuery(""); setStatusFilter("ALL"); }} /> : (
            <>
              <ul className="tripz-dashboard__grid">{visibleTrips.map((trip, index) => <TripCard key={trip.id} trip={trip} index={index} />)}</ul>
              {filteredTrips.length > visibleTrips.length && <div className="tripz-dashboard__more"><Button type="button" variant="outline" onClick={() => setPageState({ key: pageKey, size: pageSize + TRIP_PAGE_SIZE })}>Xem thêm hành trình</Button></div>}
            </>
          )}
        </section>
      )}
      </div><DashboardWidgets /></div>
      <Link href="/planner/new" className="tripz-dashboard__fab"><Plus aria-hidden="true" />New Trip</Link>
    </div>
  );
}

function Spotlight({ trip }: { trip: TripListItem }) {
  return <Link href={`/planner/${trip.id}`} className="tripz-dashboard__spotlight">
    <div className="tripz-dashboard__topo" aria-hidden="true" />
    <div className="tripz-dashboard__spotlight-content">
      <div className="tripz-dashboard__spotlight-top"><span className="tripz-dashboard__badge"><i />{tripMoment(trip)}</span><ArrowRight aria-hidden="true" /></div>
      <div><p className="tripz-dashboard__eyebrow">Hành trình nổi bật</p><h2>{trip.title}</h2></div>
      <div className="tripz-dashboard__pass">
        <div><span>Khởi hành</span><strong>{formatDate(trip.startDate)}</strong></div>
        <div><span>Thời lượng</span><strong>{tripDays(trip)} <small>ngày</small></strong></div>
        <div><span>Trạng thái</span><strong>{statusLabels[trip.status]}</strong></div>
        <div><span>Vai trò</span><strong>{roleText(trip)}</strong></div>
      </div>
    </div>
  </Link>;
}

function Atlas({ trips, count }: { trips: readonly TripListItem[]; count: (filter: StatusFilter) => number }) {
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0);
  return <section className="tripz-dashboard__atlas" aria-label="Tổng quan hành trình">
    <div><MapPin aria-hidden="true" /><span>Atlas · Countries visited</span><strong>— <small>of 195</small></strong><small>Đang chờ dữ liệu Atlas</small></div>
    <div><CalendarDays aria-hidden="true" /><span>Trips total</span><strong>{count("ALL")}</strong><small>hành trình đã tạo</small></div>
    <div><Plane aria-hidden="true" /><span>Days traveled</span><strong>{totalDays} <small>days</small></strong><small>across all trips</small></div>
    <div><Users aria-hidden="true" /><span>Distance flown</span><strong>— <small>km</small></strong><small>Đang chờ dữ liệu quãng đường</small></div>
  </section>;
}

function TripCard({ trip, index }: { trip: TripListItem; index: number }) {
  return <li><Link href={`/planner/${trip.id}`} className="tripz-dashboard__trip-card">
    <div className={`tripz-dashboard__trip-art art-${index % 4}`} aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
    <div className="tripz-dashboard__trip-body"><p>{tripMoment(trip)}</p><h3>{trip.title}</h3><span><CalendarDays aria-hidden="true" />{formatDateRange(trip.startDate, trip.endDate)}</span></div>
    <div className="tripz-dashboard__trip-footer"><span>{tripDays(trip)} ngày · {roleText(trip)}</span><ArrowRight aria-hidden="true" /></div>
  </Link></li>;
}

function EmptyTripState() { return <section className="tripz-dashboard__empty"><Plane aria-hidden="true" /><p className="tripz-dashboard__eyebrow">Chuyến đầu tiên</p><h2>Chưa có hành trình nào.</h2><p>Tạo lịch trình, thêm điểm dừng và mời người đồng hành cho chuyến đi đầu tiên của bạn.</p><Button asChild size="lg"><Link href="/planner/new"><Plus aria-hidden="true" />Tạo hành trình</Link></Button></section>; }
function NoMatches({ onClear }: { onClear: () => void }) { return <div className="tripz-dashboard__empty tripz-dashboard__empty--small"><Search aria-hidden="true" /><h3>Không tìm thấy hành trình phù hợp</h3><Button type="button" variant="outline" onClick={onClear}>Xóa bộ lọc</Button></div>; }
function DashboardSkeleton() { return <div className="space-y-8"><Skeleton className="h-[420px] rounded-[2rem]" /><div className="grid grid-cols-4 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div></div>; }

/** TREK's persistent dashboard tool rail; each stays visible if its Tripz data source is not available yet. */
function DashboardWidgets() {
  const [amount, setAmount] = useState("100"); const [from, setFrom] = useState("EUR"); const [to, setTo] = useState("USD"); const [zones, setZones] = useState(["Saigon", "London"]);
  return <aside className="tripz-dashboard__widgets" aria-label="Công cụ hành trình">
    <section className="tripz-tool"><ToolHead icon={<RefreshCw />} title="Currency" action={<RefreshCw />} /><div className="tripz-fx"><label><span>From</span><input value={amount} onChange={(e) => setAmount(e.target.value)} /><select value={from} onChange={(e) => setFrom(e.target.value)}><option>EUR</option><option>USD</option><option>VND</option></select></label><button type="button" onClick={() => { setFrom(to); setTo(from); }} aria-label="Đổi tiền tệ"><ArrowRightLeft /></button><label><span>To</span><output>{amount ? (Number(amount) * 1.1176).toFixed(2) : "—"}</output><select value={to} onChange={(e) => setTo(e.target.value)}><option>USD</option><option>EUR</option><option>VND</option></select></label></div><p>1 {from} = 1.1176 {to}</p></section>
    <section className="tripz-tool"><ToolHead icon={<Bookmark />} title="Collections" action={<ArrowRight />} /><div className="tripz-collections">{["Địa điểm muốn đến", "Quán ngon cần thử", "Cung đường yêu thích"].map((name, index) => <button key={name} type="button" className={`collection-${index}`}><b>{name}</b><span><MapPin /> 0</span></button>)}</div></section>
    <section className="tripz-tool"><ToolHead icon={<Clock />} title="Timezones" action={<Plus />} /><div className="tripz-timezones">{zones.map((zone) => <div key={zone}><i>{zone[0]}</i><span><b>{zone}</b><small>{zone === "Saigon" ? "GMT+7" : "GMT+0"}</small></span><strong>{new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone === "Saigon" ? "Asia/Ho_Chi_Minh" : "Europe/London" }).format()}</strong><button type="button" aria-label={`Xóa ${zone}`} onClick={() => setZones((items) => items.filter((item) => item !== zone))}><X /></button></div>)}</div></section>
  </aside>;
}
function ToolHead({ icon, title, action }: { icon: React.ReactNode; title: string; action: React.ReactNode }) { return <div className="tripz-tool__head"><h2>{icon}{title}</h2><button type="button" aria-label={title}>{action}</button></div>; }
