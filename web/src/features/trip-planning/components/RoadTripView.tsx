"use client";
import { notify } from "@/lib/notify";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CheckInList from "./road/CheckInList";
import CockpitPanel from "./road/CockpitPanel";
import RoadDayPills from "./road/RoadDayPills";
import RoadHeader from "./road/RoadHeader";
import RoadMapPanel from "./road/RoadMapPanel";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import {
  getTrip,
  updateTripLocation,
  updateTripStatus,
} from "@/features/trip-planning/api/trips";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";
import FeedbackState from "@/components/ui/FeedbackState";
import { trackAnalytics } from "@/lib/analytics/analytics";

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
      notify.success("Đã sao chép liên kết chuyến đi.");
    } catch {
      notify.error("Không sao chép được liên kết. Hãy sao chép thủ công từ thanh địa chỉ.");
    }
  };

  const handleCompleteTrip = () => setConfirmingComplete(true);

  const confirmCompleteTrip = async () => {
    setConfirmingComplete(false);
    setCompletingTrip(true);
    try {
      await updateTripStatus(tripId, "COMPLETED");
      notify.success("Chuyến đi đã hoàn tất. Chúc mừng bạn!");
      router.push(`/memory/${tripId}`);
    } catch (cause) {
      notify.error("Không thể hoàn tất chuyến đi.", { cause: cause });
      setCompletingTrip(false);
    }
  };

  const handleToggleLocationSharing = async () => {
    if (!isSharingLocation) {
      if (!navigator.geolocation) {
        notify.error("Thiết bị không hỗ trợ định vị GPS.");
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
            notify.success("Đang chia sẻ vị trí với bạn đồng hành.");
          } catch (cause) {
            notify.error("Không thể chia sẻ vị trí.", { cause: cause });
          }
        },
        (err) => {
          notify.error(
            err.code === err.PERMISSION_DENIED
              ? "Bạn chưa cho phép truy cập vị trí. Hãy bật quyền vị trí cho Tripz trong trình duyệt."
              : err.code === err.TIMEOUT
                ? "Lấy vị trí quá lâu. Hãy ra nơi thoáng hơn rồi thử lại."
                : "Chưa xác định được vị trí của bạn lúc này.",
            { id: "gps" },
          );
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
        notify.info("Đã tắt chia sẻ vị trí.");
      } catch (cause) {
        notify.error("Không thể tắt chia sẻ vị trí.", { cause: cause });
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

      <RoadHeader
        trip={trip}
        copiedLink={copiedLink}
        canComplete={canComplete}
        completing={completingTrip}
        onCopyLink={() => void copyMobileLink()}
        onComplete={() => void handleCompleteTrip()}
      />

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-5">
          <CockpitPanel sharing={isSharingLocation} onToggleSharing={() => void handleToggleLocationSharing()} nextStop={nextStop} />
          <RoadDayPills days={trip.days} activeIndex={dayIndex} onSelect={setDayIndex} />
          {activeDay && <CheckInList tripId={trip.id} day={activeDay} checkIns={checkIns} onToggle={toggleCheckIn} />}
        </div>
        <RoadMapPanel stops={activeStops} dayIndex={activeDay?.dayIndex ?? 1} />
      </div>
    </div>
  );
}
