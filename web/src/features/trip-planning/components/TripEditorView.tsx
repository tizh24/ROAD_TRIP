"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import {
  getTrip,
  moveStop,
  removeStop,
  reorderStops,
  updateTripVisibility,
} from "@/features/trip-planning/api/trips";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";
import PlaceSearch from "./PlaceSearch";
import CollaborationPanel from "./CollaborationPanel";
import DayTabs from "./planner/DayTabs";
import MapPanel from "./planner/MapPanel";
import PlannerHeader from "./planner/PlannerHeader";
import StopCard from "./planner/StopCard";
import StopControls from "./planner/StopControls";
import VisibilityPanel from "./planner/VisibilityPanel";
import { trackAnalytics } from "@/lib/analytics/analytics";
import FeedbackState from "@/components/ui/FeedbackState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useErrorToast } from "@/lib/use-error-toast";
import { notify } from "@/lib/notify";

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

  // Failures and conflicts are announced as toasts, never as boxes inside the page.
  useErrorToast(mutationError, "trip-mutation", { label: "Tải lại", onClick: () => void load() });
  useEffect(() => {
    if (conflictNotice) notify.warning(conflictNotice, { id: "trip-conflict", duration: 12000, onDismiss: () => setConflictNotice(undefined) });
  }, [conflictNotice]);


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
      notify.success(newVisibility === "PRIVATE" ? "Chuyến đi đã chuyển về riêng tư." : newVisibility === "UNLISTED" ? "Ai có liên kết đều xem được chuyến đi." : "Chuyến đi đã được công khai lên cộng đồng.");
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
      notify.success("Đã sao chép liên kết.", { id: "copy-link" });
    } catch {
      notify.error("Không sao chép được liên kết. Hãy sao chép thủ công từ thanh địa chỉ.", { id: "copy-link" });
    }
  }

  const visibilityLabel = trip.visibility === "PUBLISHED" ? "Công khai" : trip.visibility === "UNLISTED" ? "Có liên kết" : "Riêng tư";
  const roleLabel = trip.role === "OWNER" ? "Chủ chuyến đi" : canEdit ? "Thành viên có thể chỉnh sửa" : "Thành viên chỉ xem";

  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <PlannerHeader trip={trip} canEdit={canEdit} roleLabel={roleLabel} visibilityLabel={visibilityLabel} totalStops={totalStops} completion={completion} />

      {trip.role === "OWNER" && (
        <VisibilityPanel
          visibility={trip.visibility}
          saving={visibilitySaving}
          error={visibilityError}
          copied={copiedLink}
          onChange={(next) => void handleVisibilityChange(next)}
          onCopy={() => void copyShareLink()}
        />
      )}

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-7">
          <DayTabs
            days={trip.days}
            activeIndex={dayIndex}
            onSelect={(index) => {
              setDayIndex(index);
              setSelectedStopId(undefined);
            }}
          />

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
                    selected={(selectedStopId ? selectedStopId === stop.id : index === 0)}
                    onSelect={() => setSelectedStopId(stop.id)}
                    editable={canEdit}
                    onRefresh={load}
                    controls={
                      <StopControls
                        stop={stop}
                        index={index}
                        count={activeDay.stops.length}
                        days={trip.days}
                        activeDayId={activeDay.id}
                        busy={busyStopId !== undefined}
                        onReorder={(id, direction) => void reorder(id, direction)}
                        onMove={(id, target) => void move(id, target)}
                        onRemove={setStopToRemove}
                      />
                    }
                  />
                ))}
              </ol>
            )}

            {canEdit && <PlaceSearch tripId={trip.id} dayId={activeDay.id} stopCount={activeDay.stops.length} onAdded={() => void load()} />}
          </section>

          {trip.role === "OWNER" && <CollaborationPanel tripId={trip.id} />}
        </div>

        <MapPanel day={activeDay} selectedStopId={selectedStopId} />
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
