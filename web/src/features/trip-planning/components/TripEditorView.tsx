"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CalendarDays, Check, CheckCircle2, ChevronDown, ChevronUp, Copy, Eye, Map as MapIcon, MapPin, Navigation, Share2, Trash2, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import {
  getTrip,
  moveStop,
  removeStop,
  reorderStops,
  updateStop,
  updateTripVisibility,
} from "@/features/trip-planning/api/trips";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";
import PlaceSearch from "./PlaceSearch";
import CollaborationPanel from "./CollaborationPanel";
import { trackAnalytics } from "@/lib/analytics/analytics";
import FeedbackState from "@/components/ui/FeedbackState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false, loading: () => <div className="h-full min-h-64 animate-pulse rounded-2xl bg-muted p-6 text-sm text-muted-foreground">Đang tải bản đồ…</div> });
type State = { kind: "loading" } | { kind: "ready"; trip: TripDetail } | { kind: "missing" } | { kind: "forbidden" } | { kind: "error"; message: string };

export default function TripEditorView({ tripId }: { tripId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [dayIndex, setDayIndex] = useState(0);
  const [selectedStopId, setSelectedStopId] = useState<string>();
  const [mutationError, setMutationError] = useState<string>();
  const [conflictNotice, setConflictNotice] = useState<string>();
  const [visibilitySaving, setVisibilitySaving] = useState(false);
  const [visibilityError, setVisibilityError] = useState<string>();
  const [copiedLink, setCopiedLink] = useState(false);
  const [busyStopId, setBusyStopId] = useState<string>();
  const [stopToRemove, setStopToRemove] = useState<{ id: string; name: string }>();

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try { setState({ kind: "ready", trip: await getTrip(tripId) }); }
    catch (error) {
      if (error instanceof GatewayApiError && error.code === "TRIP_NOT_FOUND") setState({ kind: "missing" });
      else if (error instanceof GatewayApiError && error.code === "FORBIDDEN") setState({ kind: "forbidden" });
      else setState({ kind: "error", message: error instanceof Error ? error.message : "Không thể tải lịch trình." });
    }
  }, [tripId]);
  useEffect(() => { queueMicrotask(() => { void load(); }); }, [load]);
  useEffect(() => { if (state.kind === "ready") trackAnalytics("trip_edit_resumed", { role: state.trip.role, permission: state.trip.permission }, { dedupeKey: state.trip.id }); }, [state]);


  const frame = "page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0";
  if (state.kind === "loading") return <div className={frame} aria-busy="true" aria-label="Đang tải lịch trình"><div className="glass h-24 animate-pulse" /><div className="glass h-96 animate-pulse" /></div>;
  if (state.kind === "missing" || state.kind === "forbidden") return <div className={frame}><FeedbackState kind={state.kind === "missing" ? "empty" : "permission"} title={state.kind === "missing" ? "Không tìm thấy chuyến đi" : "Bạn không có quyền truy cập"} description={state.kind === "missing" ? "Chuyến đi có thể đã bị xóa hoặc không còn tồn tại." : "Bạn cần lời mời hợp lệ để xem lịch trình này."}><Link href="/dashboard" className="focus-ring text-sm font-bold text-primary hover:underline">Về danh sách chuyến đi</Link></FeedbackState></div>;
  if (state.kind === "error") return <div className={frame}><FeedbackState kind="error" title="Không thể tải lịch trình" description={state.message} actionLabel="Thử lại" onAction={() => void load()} /></div>;
  const { trip } = state;
  const activeDay = trip.days[dayIndex]!;
  const canEdit = trip.role === "OWNER" || trip.permission === "EDIT";
  const totalStops = trip.days.reduce((total, day) => total + day.stops.length, 0);
  const completion = trip.days.length ? Math.round((trip.days.filter((day) => day.stops.length > 0).length / trip.days.length) * 100) : 0;

  async function remove(stopId: string) {
    setMutationError(undefined);
    setBusyStopId(stopId);
    try { await removeStop(trip.id, stopId); await load(); }
    catch (error) { setMutationError(error instanceof Error ? error.message : "Không thể xóa điểm dừng."); }
    finally { setBusyStopId(undefined); }
  }

  async function reorder(stopId: string, direction: -1 | 1) {
    const stops = [...activeDay.stops];
    const from = stops.findIndex((stop) => stop.id === stopId);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= stops.length) return;
    [stops[from], stops[to]] = [stops[to]!, stops[from]!];
    setMutationError(undefined);
    setConflictNotice(undefined);
    setBusyStopId(stopId);
    try {
      await reorderStops(trip.id, activeDay.id, stops.map((stop) => stop.id), trip.version);
      await load();
    } catch (error) {
      if (error instanceof GatewayApiError && (error.code === "TRIP_VERSION_CONFLICT" || error.message.includes("version"))) {
        setConflictNotice("Hành trình vừa được cập nhật bởi thành viên khác. Đang tự động làm mới để lấy dữ liệu mới nhất...");
        await load();
      } else {
        setMutationError(error instanceof Error ? error.message : "Không thể đổi thứ tự điểm dừng.");
      }
    } finally {
      setBusyStopId(undefined);
    }
  }

  async function move(stopId: string, targetDayId: string) {
    setMutationError(undefined);
    setConflictNotice(undefined);
    setBusyStopId(stopId);
    try {
      await moveStop(trip.id, stopId, targetDayId, 1, trip.version);
      await load();
    } catch (error) {
      if (error instanceof GatewayApiError && (error.code === "TRIP_VERSION_CONFLICT" || error.message.includes("version"))) {
        setConflictNotice("Hành trình vừa được cập nhật bởi thành viên khác. Đang tự động làm mới để lấy dữ liệu mới nhất...");
        await load();
      } else {
        setMutationError(error instanceof Error ? error.message : "Không thể chuyển ngày cho điểm dừng.");
      }
    } finally {
      setBusyStopId(undefined);
    }
  }

  async function handleVisibilityChange(newVisibility: "PRIVATE" | "UNLISTED" | "PUBLISHED") {
    if (newVisibility === trip.visibility) return;
    setVisibilitySaving(true);
    setVisibilityError(undefined);
    try {
      await updateTripVisibility(trip.id, newVisibility);
      trackAnalytics("trip_visibility_updated", { visibility: newVisibility }, { dedupeKey: trip.id });
      await load();
    } catch (err) {
      if (err instanceof GatewayApiError && err.code === "TRIP_INCOMPLETE_FOR_PUBLICATION") {
        setVisibilityError("Chuyến đi cần có ít nhất một điểm dừng trước khi có thể công khai.");
      } else {
        setVisibilityError(err instanceof Error ? err.message : "Không thể cập nhật quyền hiển thị.");
      }
    } finally {
      setVisibilitySaving(false);
    }
  }

  async function copyShareLink() {
    const url = `${window.location.origin}/planner/${trip.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // clipboard access fallback
    }
  }

  const visibilityLabel = trip.visibility === "PUBLISHED" ? "Công khai" : trip.visibility === "UNLISTED" ? "Có liên kết" : "Riêng tư";
  const roleLabel = trip.role === "OWNER" ? "Chủ chuyến đi" : canEdit ? "Thành viên có thể chỉnh sửa" : "Thành viên chỉ xem";


  const selectedStop = activeDay.stops.find((stop) => stop.id === selectedStopId) ?? activeDay.stops[0];
  const roleTone = trip.role === "OWNER" ? "border-primary/20 bg-primary-soft text-primary-ink" : canEdit ? "border-teal/20 bg-teal-soft text-teal" : "border-warning/30 bg-warning-soft text-warning";

  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      {/* Trip header: breadcrumb, role badge, title, facts and actions */}
      <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link href="/trips" className="focus-ring rounded font-medium text-muted-foreground hover:text-primary">
              Chuyến đi
            </Link>
            <span className="text-border" aria-hidden="true">/</span>
            <span className={`rounded-lg border px-2 py-0.5 text-[0.6875rem] font-bold uppercase ${roleTone}`}>{roleLabel}</span>
            <span className="rounded-lg bg-muted px-2 py-0.5 text-[0.6875rem] font-semibold text-muted-foreground">{visibilityLabel}</span>
          </div>
          <h1 className="text-title break-words">{trip.title}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {trip.description || "Thêm các điểm dừng để biến ý tưởng thành một hành trình rõ ràng."}
          </p>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-muted-foreground">
            <Fact icon={CalendarDays} label="Thời gian" value={`${trip.days.length} ngày`} />
            <Fact icon={MapPin} label="Điểm dừng" value={`${totalStops} nơi`} />
            <Fact icon={Wallet} label="Dự toán" value={`${trip.budgetAmount.toLocaleString("vi-VN")} ${trip.currency}`} strong />
            <Fact icon={CheckCircle2} label="Hoàn thiện" value={`${completion}%`} />
          </dl>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {canEdit ? (
            <Button asChild className="bg-teal text-teal-foreground hover:bg-teal/90">
              <Link href={`/road/${trip.id}`}>
                <Navigation aria-hidden="true" /> Bắt đầu chuyến đi
              </Link>
            </Button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2 text-xs font-semibold text-warning">
              <Eye className="size-4" aria-hidden="true" /> Chế độ chỉ xem
            </span>
          )}
        </div>
      </header>

      {conflictNotice && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm">
          <span>{conflictNotice}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setConflictNotice(undefined)}>
            Đóng
          </Button>
        </div>
      )}

      {trip.role === "OWNER" && (
        <section className="glass p-5" aria-labelledby="visibility-controls-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="visibility-controls-title" className="flex items-center gap-2 text-sm font-bold">
                <Share2 className="size-4 text-primary" aria-hidden="true" /> Chế độ chia sẻ
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                {trip.visibility === "PUBLISHED"
                  ? "Chuyến đi đang hiển thị công khai trên Khám phá cộng đồng. Bất kỳ ai cũng có thể xem và nhân bản."
                  : trip.visibility === "UNLISTED"
                    ? "Chuyến đi không xuất hiện công khai nhưng bất kỳ ai có đường liên kết đều xem được."
                    : "Chuyến đi hoàn toàn riêng tư. Chỉ bạn và thành viên được mời mới có quyền truy cập."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Chọn chế độ hiển thị"
                disabled={visibilitySaving}
                value={trip.visibility ?? "PRIVATE"}
                onChange={(e) => void handleVisibilityChange(e.target.value as "PRIVATE" | "UNLISTED" | "PUBLISHED")}
                className="field w-auto min-w-44"
              >
                <option value="PRIVATE">Riêng tư</option>
                <option value="UNLISTED">Có liên kết</option>
                <option value="PUBLISHED">Công khai cộng đồng</option>
              </select>
              {(trip.visibility === "UNLISTED" || trip.visibility === "PUBLISHED") && (
                <Button type="button" variant="outline" onClick={() => void copyShareLink()}>
                  {copiedLink ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copiedLink ? "Đã sao chép!" : "Sao chép liên kết"}
                </Button>
              )}
            </div>
          </div>
          {visibilityError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {visibilityError}
            </p>
          )}
        </section>
      )}

      {/* Split view: itinerary on the left, sticky map with the selected stop on the right */}
      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-7">
          <nav aria-label="Các ngày trong chuyến đi">
            <h2 className="sr-only">Lịch trình</h2>
            <div className="scroll-x flex gap-2.5 pb-1 xl:grid xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] xl:overflow-visible">
              {trip.days.map((day, index) => {
                const active = index === dayIndex;
                return (
                  <button
                    type="button"
                    key={day.id}
                    aria-pressed={active}
                    onClick={() => {
                      setDayIndex(index);
                      setSelectedStopId(undefined);
                    }}
                    className={`focus-ring min-w-36 shrink-0 rounded-2xl border p-3 text-left transition-all xl:min-w-0 ${
                      active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "glass hover:bg-card"
                    }`}
                  >
                    <span className="block truncate text-xs font-bold">Ngày {day.dayIndex}</span>
                    <span className={`mt-0.5 block truncate text-[0.6875rem] tabular-nums ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {day.date} · {day.stops.length} điểm
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          <section aria-labelledby="day-title" className="glass space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <h2 id="day-title" className="text-xs font-bold">
                  Ngày {activeDay.dayIndex} · <span className="tabular-nums">{activeDay.date}</span>
                </h2>
                <p className="text-[0.6875rem] text-muted-foreground">
                  {canEdit ? "Chọn một thẻ để định vị trên bản đồ, thêm hoặc sắp xếp điểm dừng." : "Chọn một thẻ để định vị trên bản đồ."}
                </p>
              </div>
              <span className="rounded-lg bg-muted px-2.5 py-1 text-[0.6875rem] font-semibold text-muted-foreground">{activeDay.stops.length} điểm dừng</span>
            </div>

            {mutationError && (
              <p role="alert" className="text-sm text-destructive">
                {mutationError}{" "}
                <button type="button" onClick={() => void load()} className="focus-ring rounded font-medium underline">
                  Tải lại
                </button>
              </p>
            )}

            {!canEdit && (
              <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning-soft p-3 text-xs text-warning">
                <Eye className="size-4 shrink-0" aria-hidden="true" />
                <span>Bạn đang xem với quyền chỉ xem: tìm địa điểm, đổi thứ tự và xóa điểm dừng đã được khóa.</span>
              </div>
            )}

            {activeDay.stops.length === 0 ? (
              <div className="rounded-2xl border border-dashed px-6 py-10 text-center">
                <h3 className="text-base font-semibold">Ngày này chưa có điểm dừng</h3>
                <p className="mt-1 text-sm text-muted-foreground">{canEdit ? "Tìm địa điểm bên dưới để bắt đầu xây hành trình." : "Chủ chuyến đi chưa thêm địa điểm nào."}</p>
              </div>
            ) : (
              <ol aria-label="Điểm dừng ngày hiện tại" className="relative space-y-3 pl-6 before:absolute before:top-4 before:bottom-4 before:left-2.5 before:w-0.5 before:bg-primary/25 before:content-['']">
                {activeDay.stops.map((stop, index) => (
                  <StopCard
                    key={stop.id}
                    stop={stop}
                    tripId={trip.id}
                    selected={selectedStop?.id === stop.id}
                    onSelect={() => setSelectedStopId(stop.id)}
                    editable={canEdit}
                    onRefresh={load}
                    controls={
                      <>
                        <Button type="button" variant="outline" size="sm" aria-label={`Đưa ${stop.name} lên`} disabled={index === 0 || busyStopId !== undefined} onClick={() => void reorder(stop.id, -1)}>
                          <ChevronUp aria-hidden="true" /> Lên
                        </Button>
                        <Button type="button" variant="outline" size="sm" aria-label={`Đưa ${stop.name} xuống`} disabled={index === activeDay.stops.length - 1 || busyStopId !== undefined} onClick={() => void reorder(stop.id, 1)}>
                          <ChevronDown aria-hidden="true" /> Xuống
                        </Button>
                        {trip.days.length > 1 && (
                          <select
                            aria-label={`Chuyển ${stop.name} sang ngày khác`}
                            value=""
                            disabled={busyStopId !== undefined}
                            onChange={(event) => {
                              if (event.target.value) void move(stop.id, event.target.value);
                            }}
                            className="field min-h-9 w-auto py-1 text-xs"
                          >
                            <option value="">Chuyển sang ngày…</option>
                            {trip.days
                              .filter((day) => day.id !== activeDay.id)
                              .map((day) => (
                                <option key={day.id} value={day.id}>
                                  Ngày {day.dayIndex} · {day.date}
                                </option>
                              ))}
                          </select>
                        )}
                        <Button type="button" variant="outline" size="sm" aria-label={`Xóa ${stop.name}`} disabled={busyStopId !== undefined} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setStopToRemove({ id: stop.id, name: stop.name })}>
                          <Trash2 aria-hidden="true" /> Xóa
                        </Button>
                      </>
                    }
                  />
                ))}
              </ol>
            )}

            {canEdit && <PlaceSearch tripId={trip.id} dayId={activeDay.id} stopCount={activeDay.stops.length} onAdded={() => void load()} />}
          </section>

          {trip.role === "OWNER" && <CollaborationPanel tripId={trip.id} />}
        </div>

        <section aria-labelledby="map-title" className="min-w-0 xl:sticky xl:top-5 xl:col-span-5">
          <div className="glass flex h-[min(44rem,calc(100dvh-8rem))] min-h-96 flex-col gap-3 overflow-hidden p-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 id="map-title" className="flex items-center gap-2 text-xs font-bold">
                <MapIcon className="size-4 text-primary" aria-hidden="true" /> Bản đồ ngày {activeDay.dayIndex}
              </h2>
              <span className="rounded-lg bg-foreground/85 px-2.5 py-1 font-mono text-[0.6875rem] text-background">{activeDay.stops.length} điểm</span>
            </div>
            <div className="min-h-0 flex-1">
              <RouteMap stops={activeDay.stops} />
            </div>
            {selectedStop && (
              <div className="space-y-1.5 rounded-2xl border bg-card/95 p-3.5 text-xs shadow-sm">
                <span className="inline-block rounded-lg border border-primary/20 bg-primary-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-primary-ink">
                  Điểm dừng đang chọn · #{selectedStop.stopIndex}
                </span>
                <p className="text-sm font-bold">{selectedStop.name}</p>
                <p className="text-muted-foreground">{selectedStop.address}</p>
                <p className="font-mono text-[0.6875rem] text-muted-foreground/80">
                  {selectedStop.latitude.toFixed(4)}° N, {selectedStop.longitude.toFixed(4)}° E
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={stopToRemove !== undefined}
        title="Xóa điểm dừng này?"
        description={stopToRemove ? `“${stopToRemove.name}” sẽ bị xóa khỏi lịch trình của Ngày ${activeDay.dayIndex}.` : ""}
        confirmLabel="Xóa điểm dừng"
        busy={busyStopId !== undefined}
        onClose={() => setStopToRemove(undefined)}
        onConfirm={() => {
          const target = stopToRemove;
          if (!target) return;
          void remove(target.id).finally(() => setStopToRemove(undefined));
        }}
      />
    </div>
  );
}

function Fact({ icon: Icon, label, value, strong }: { icon: LucideIcon; label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="size-3.5 text-primary" aria-hidden="true" />
      <dt className="sr-only">{label}</dt>
      <dd className={strong ? "font-semibold text-foreground" : ""}>{value}</dd>
    </div>
  );
}

function StopCard({
  stop,
  tripId,
  selected,
  onSelect,
  editable,
  controls,
  onRefresh,
}: {
  stop: TripDetail["days"][number]["stops"][number];
  tripId: string;
  selected: boolean;
  onSelect: () => void;
  editable: boolean;
  controls: ReactNode;
  onRefresh: () => Promise<void>;
}) {
  const [notes, setNotes] = useState(stop.notes ?? "");
  const [status, setStatus] = useState<"saved" | "saving" | "failed">("saved");
  useEffect(() => {
    if (!editable || notes === (stop.notes ?? "")) return;
    const timer = window.setTimeout(async () => {
      setStatus("saving");
      try {
        await updateStop(tripId, { ...stop, notes: notes || null });
        setStatus("saved");
        await onRefresh();
      } catch {
        setStatus("failed");
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [editable, notes, onRefresh, stop, tripId]);

  return (
    <li
      onClick={onSelect}
      className={`relative cursor-pointer rounded-xl border p-4 transition-all ${
        selected ? "border-primary/60 bg-primary-soft/70 shadow-xs" : "border-border/80 bg-muted/60 hover:bg-card"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-4 -left-[1.85rem] grid size-5 place-items-center rounded-full border-2 border-card text-[0.625rem] font-bold shadow-xs ${
          selected ? "bg-primary text-primary-foreground" : "bg-slate-300 text-slate-800"
        }`}
      >
        {stop.stopIndex}
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-bold">
          <span className="sr-only">Điểm dừng {stop.stopIndex}: </span>
          {stop.name}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{stop.address}</p>
        {editable ? (
          <label className="mt-3 block text-xs font-semibold" onClick={(event) => event.stopPropagation()}>
            Ghi chú
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="field mt-1 min-h-20" aria-describedby={`${stop.id}-save`} placeholder="Mẹo đường đi, thời điểm phù hợp…" />
          </label>
        ) : (
          stop.notes && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{stop.notes}</p>
        )}
        <p id={`${stop.id}-save`} role="status" aria-live="polite" className={`mt-2 text-[0.6875rem] ${status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
          {status === "saving" ? "Đang lưu ghi chú…" : status === "failed" ? "Không thể lưu. Chỉnh sửa vẫn được giữ ở đây; hãy thử lại hoặc tải lại." : "Đã lưu"}
        </p>
        {editable && (
          <div className="mt-2 flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
            {controls}
          </div>
        )}
      </div>
    </li>
  );
}
