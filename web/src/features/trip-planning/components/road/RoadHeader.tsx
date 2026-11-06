import Link from "next/link";
import { ArrowLeft, CheckCircle2, Radio, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

/** Header of /road/[id]: back link, live badge, title and the finish / handoff actions. */
export default function RoadHeader({
  trip,
  copiedLink,
  canComplete,
  completing,
  onCopyLink,
  onComplete,
}: {
  trip: TripDetail;
  copiedLink: boolean;
  canComplete: boolean;
  completing: boolean;
  onCopyLink: () => void;
  onComplete: () => void;
}) {
  return (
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
        <Button type="button" variant="outline" onClick={onCopyLink}>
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
            <Button type="button" className="bg-foreground text-background hover:bg-foreground/90" onClick={onComplete} disabled={completing}>
              <CheckCircle2 aria-hidden="true" />
              {completing ? "Đang xử lý…" : "Kết thúc chuyến"}
            </Button>
          )
        )}
      </div>
    </header>
  );
}
