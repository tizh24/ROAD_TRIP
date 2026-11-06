"use client";
import { toast } from "@/components/ui/sonner";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Circle, ExternalLink, LocateFixed, MapPin, Navigation, PhoneCall, Radio, Smartphone } from "lucide-react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import {
  getTrip,
  updateTripLocation,
  updateTripStatus,
} from "@/features/trip-planning/api/trips";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";
import FeedbackState from "@/components/ui/FeedbackState";
import { trackAnalytics } from "@/lib/analytics/analytics";

const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false, loading: () => <div className="h-full min-h-64 animate-pulse rounded-2xl bg-muted p-6 text-sm text-muted-foreground">Đang tải bản đồ…</div> });

type State =
  | { kind: "loading" }
  | { kind: "ready"; trip: TripDetail }
  | { kind: "missing" }
  | { kind: "forbidden" }
  | { kind: "error"; message: string };

export default function RoadTripView({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [dayIndex, setDayIndex] = useState(0);
  const [checkIns, setCheckIns] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [completingTrip, setCompletingTrip] = useState(false);
  const [confirmingComplete, setConfirmingComplete] = useState(false);
  const [isSharingLocation, setIsSharingLocation] = useState(false);

  // Load check-in records from localStorage on client
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem(`roadtrip_checkins_${tripId}`);
        if (stored) {
          setCheckIns(JSON.parse(stored) as Record<string, boolean>);
        }
      } catch {
        // localStorage unavailable or restricted
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [tripId]);

  const toggleCheckIn = (stopId: string) => {
    setCheckIns((prev) => {
      const next = { ...prev, [stopId]: !prev[stopId] };
      try {
        localStorage.setItem(`roadtrip_checkins_${tripId}`, JSON.stringify(next));
      } catch {
        // quota exceeded or storage blocked
      }
      return next;
    });
  };

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const trip = await getTrip(tripId);
      setState({ kind: "ready", trip });
    } catch (error) {
      if (error instanceof GatewayApiError && error.code === "TRIP_NOT_FOUND") {
        setState({ kind: "missing" });
      } else if (error instanceof GatewayApiError && error.code === "FORBIDDEN") {
        setState({ kind: "forbidden" });
      } else {
        setState({
          kind: "error",
          message: error instanceof Error ? error.message : "Không thể tải thông tin chuyến đi.",
        });
      }
    }
  }, [tripId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (state.kind === "ready") {
      trackAnalytics(
        "road_trip_viewed",
        { role: state.trip.role, permission: state.trip.permission },
        { dedupeKey: state.trip.id },
      );
    }
  }, [state]);

  const copyMobileLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // clipboard access fallback
    }
  };

  const handleCompleteTrip = () => setConfirmingComplete(true);

  const confirmCompleteTrip = async () => {
    setConfirmingComplete(false);
    setCompletingTrip(true);
    try {
      await updateTripStatus(tripId, "COMPLETED");
      router.push(`/memory/${tripId}`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không thể hoàn tất chuyến đi.");
      setCompletingTrip(false);
    }
  };

  const handleToggleLocationSharing = async () => {
    if (!isSharingLocation) {
      if (!navigator.geolocation) {
        toast.error("Thiết bị không hỗ trợ định vị GPS.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await updateTripLocation(tripId, {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              sharingActive: true,
              consentGiven: true,
            });
            setIsSharingLocation(true);
          } catch (cause) {
            toast.error(cause instanceof Error ? cause.message : "Không thể chia sẻ vị trí.");
          }
        },
        (err) => {
          toast.error(`Không thể lấy tọa độ GPS: ${err.message}`);
        },
        { enableHighAccuracy: true },
      );
    } else {
      try {
        await updateTripLocation(tripId, {
          latitude: 0,
          longitude: 0,
          sharingActive: false,
          consentGiven: false,
        });
        setIsSharingLocation(false);
      } catch (cause) {
        toast.error(cause instanceof Error ? cause.message : "Không thể tắt chia sẻ vị trí.");
      }
    }
  };

  const frame = "page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0";

  if (state.kind === "loading") {
    return (
      <div className={frame} aria-busy="true" aria-label="Đang tải chế độ đi đường">
        <div className="glass h-24 animate-pulse" />
        <div className="glass h-96 animate-pulse" />
      </div>
    );
  }

  if (state.kind === "missing" || state.kind === "forbidden") {
    return (
      <div className={frame}>
        <FeedbackState
          kind={state.kind === "missing" ? "empty" : "permission"}
          title={state.kind === "missing" ? "Không tìm thấy chuyến đi" : "Bạn không có quyền truy cập"}
          description={
            state.kind === "missing"
              ? "Chuyến đi có thể đã bị xóa hoặc không còn tồn tại."
              : "Bạn cần là thành viên của chuyến đi để truy cập chế độ đi đường."
          }
        >
          <Link href="/dashboard" className="focus-ring text-sm font-semibold text-primary hover:underline">
            Về danh sách chuyến đi
          </Link>
        </FeedbackState>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className={frame}>
        <FeedbackState kind="error" title="Không thể tải chuyến đi" description={state.message} actionLabel="Thử lại" onAction={() => void load()} />
      </div>
    );
  }

  const { trip } = state;
  const activeDay = trip.days[dayIndex] ?? trip.days[0];
  const activeStops = activeDay ? activeDay.stops : [];
  const completedStopsInDay = activeStops.filter((stop) => checkIns[stop.id]).length;
  const canComplete = trip.role === "OWNER" || trip.permission === "EDIT";
  const nextStop = activeStops.find((stop) => !checkIns[stop.id]);

  return (
    <div className={frame}>
      <ConfirmDialog
        open={confirmingComplete}
        title="Hoàn tất chuyến đi?"
        description="Hệ thống sẽ tạo kỷ niệm hành trình để cả đoàn lưu giữ hình ảnh và quyết toán chi tiêu."
        confirmLabel="Hoàn tất"
        onConfirm={confirmCompleteTrip}
        onClose={() => setConfirmingComplete(false)}
      />

      <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link href={`/planner/${trip.id}`} className="focus-ring inline-flex items-center gap-1 rounded font-medium text-muted-foreground hover:text-primary">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Quay lại lịch trình
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal/30 bg-teal-soft px-2.5 py-0.5 font-bold text-teal">
              <Radio className="size-3.5" aria-hidden="true" /> Chế độ đi đường (Road Mode)
            </span>
          </div>
          <h1 className="text-title break-words">{trip.title}</h1>
          <p className="text-xs tabular-nums text-muted-foreground">
            {trip.startDate} → {trip.endDate} · {trip.days.length} ngày
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={() => void copyMobileLink()}>
            <Smartphone aria-hidden="true" />
            {copiedLink ? "Đã sao chép liên kết!" : "Mở trên điện thoại"}
          </Button>
          {trip.status === "COMPLETED" ? (
            <Button asChild>
              <Link href={`/memory/${trip.id}`}>
                <CheckCircle2 aria-hidden="true" /> Xem Kỷ niệm chuyến đi
              </Link>
            </Button>
          ) : (
            canComplete && (
              <Button type="button" className="bg-foreground text-background hover:bg-foreground/90" onClick={() => void handleCompleteTrip()} disabled={completingTrip}>
                <CheckCircle2 aria-hidden="true" />
                {completingTrip ? "Đang xử lý…" : "Kết thúc chuyến"}
              </Button>
            )
          )}
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-5">
          {/* Cockpit: next stop, live location sharing and emergency numbers */}
          <section aria-labelledby="location-sharing-title" className="glass space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="location-sharing-title" className="text-xs font-bold tracking-wider uppercase">Chia sẻ vị trí với đoàn</h2>
              <Button type="button" size="sm" variant={isSharingLocation ? "default" : "secondary"} aria-pressed={isSharingLocation} onClick={() => void handleToggleLocationSharing()}>
                <Navigation aria-hidden="true" />
                {isSharingLocation ? "Đang bật GPS (nhấn để tắt)" : "Bật chia sẻ vị trí"}
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {isSharingLocation
                ? "Vị trí GPS của bạn đang được chia sẻ cho các thành viên trong đoàn."
                : "Chỉ chia sẻ khi bạn cho phép và có thể tắt bất cứ lúc nào."}
            </p>
            <div className="rounded-xl border border-teal/20 bg-teal-soft/60 p-3.5">
              <p className="text-[0.6875rem] font-semibold text-teal">Chặng tiếp theo</p>
              <p className="mt-0.5 text-sm font-bold">{nextStop ? nextStop.name : "Bạn đã đến mọi điểm dừng hôm nay"}</p>
              {nextStop && <p className="text-xs text-muted-foreground">{nextStop.address}</p>}
            </div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Hỗ trợ khẩn cấp">
              {[
                { number: "113", label: "CSGT / Công an" },
                { number: "115", label: "Cấp cứu y tế" },
                { number: "116", label: "Cứu hộ đường bộ" },
              ].map((item) => (
                <a key={item.number} href={`tel:${item.number}`} className="focus-ring flex min-h-16 flex-col justify-center rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2 transition-colors hover:bg-destructive/10">
                  <span className="flex items-center gap-1 text-xl font-bold tabular-nums text-destructive">
                    <PhoneCall className="size-3.5" aria-hidden="true" />
                    {item.number}
                  </span>
                  <span className="text-[0.6875rem] text-muted-foreground">{item.label}</span>
                </a>
              ))}
            </div>
          </section>

          <nav aria-label="Chọn ngày hành trình" className="scroll-x flex gap-2.5 pb-1">
            {trip.days.map((day, idx) => (
              <button
                type="button"
                key={day.id}
                aria-pressed={idx === dayIndex}
                onClick={() => setDayIndex(idx)}
                className={`focus-ring min-w-32 shrink-0 rounded-2xl border p-3 text-left transition-all ${idx === dayIndex ? "border-primary bg-primary text-primary-foreground shadow-sm" : "glass hover:bg-card"}`}
              >
                <span className="block text-xs font-bold">Ngày {day.dayIndex}</span>
                <span className={`block text-[0.6875rem] tabular-nums ${idx === dayIndex ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{day.date}</span>
              </button>
            ))}
          </nav>

          {activeDay && (
            <section className="glass space-y-3 p-5" aria-labelledby="active-day-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="active-day-heading" className="text-xs font-bold tracking-wider uppercase">
                  Check-in ngày {activeDay.dayIndex}
                </h2>
                <p className="rounded-lg bg-muted px-2.5 py-1 text-[0.6875rem] font-semibold tabular-nums text-muted-foreground">
                  Đã đến {completedStopsInDay}/{activeStops.length} điểm
                </p>
              </div>

              {activeStops.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center">
                  <h3 className="text-base font-semibold">Chưa có điểm dừng cho ngày này</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Quay lại giao diện chỉnh sửa để thêm các điểm đến vào hành trình.</p>
                  <Button asChild className="mt-5">
                    <Link href={`/planner/${trip.id}`}>Thêm điểm dừng vào kế hoạch</Link>
                  </Button>
                </div>
              ) : (
                <ol className="space-y-2.5">
                  {activeStops.map((stop, index) => {
                    const isCheckedIn = !!checkIns[stop.id];
                    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${stop.latitude},${stop.longitude}`)}`;
                    return (
                      <li key={stop.id} className="rounded-xl border border-border/80 bg-muted/60 p-3.5">
                        <div className="flex items-start gap-3">
                          <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[0.6875rem] font-bold ${isCheckedIn ? "bg-teal text-teal-foreground" : "bg-slate-300 text-slate-800"}`}>
                            {isCheckedIn ? <Check className="size-3.5" aria-hidden="true" /> : stop.stopIndex}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className={`text-sm font-bold ${isCheckedIn ? "text-muted-foreground line-through" : ""}`}>{stop.name}</h3>
                              <span className={`text-[0.6875rem] ${isCheckedIn ? "font-semibold text-teal" : "text-muted-foreground"}`}>{isCheckedIn ? "Đã đến" : `Chặng ${index + 1}`}</span>
                            </div>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{stop.address}</span>
                            </p>
                            {stop.notes && (
                              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                <strong className="font-semibold text-foreground">Ghi chú:</strong> {stop.notes}
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <Button type="button" size="sm" variant={isCheckedIn ? "outline" : "default"} className={isCheckedIn ? "" : "bg-teal text-teal-foreground hover:bg-teal/90"} onClick={() => toggleCheckIn(stop.id)}>
                                {isCheckedIn ? <Circle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
                                {isCheckedIn ? "Đánh dấu chưa đến" : "Đã đến nơi"}
                              </Button>
                              <Button asChild size="sm" variant="outline">
                                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink aria-hidden="true" /> Chỉ đường Google Maps
                                </a>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}
        </div>

        <section aria-label="Bản đồ lộ trình" className="min-w-0 xl:sticky xl:top-5 xl:col-span-7">
          <div className="glass flex h-[min(46rem,calc(100dvh-8rem))] min-h-96 flex-col gap-3 overflow-hidden p-3">
            <div className="flex items-center gap-2 px-1 text-xs font-bold">
              <LocateFixed className="size-4 text-primary" aria-hidden="true" />
              Bản đồ ngày {activeDay?.dayIndex ?? 1}
            </div>
            <div className="min-h-0 flex-1">
              <RouteMap stops={activeStops} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
