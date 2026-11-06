import Link from "next/link";
import { CalendarDays, CheckCircle2, Eye, MapPin, Navigation, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripDetail } from "@/features/trip-planning/api/trip-model";

/** Header card of /planner/[id]: breadcrumb, role badge, title, facts and the "start trip" action. */
export default function PlannerHeader({
  trip,
  canEdit,
  roleLabel,
  visibilityLabel,
  totalStops,
  completion,
}: {
  trip: TripDetail;
  canEdit: boolean;
  roleLabel: string;
  visibilityLabel: string;
  totalStops: number;
  completion: number;
}) {
  const roleTone =
    trip.role === "OWNER"
      ? "border-primary/20 bg-primary-soft text-primary-ink"
      : canEdit
        ? "border-teal/20 bg-teal-soft text-teal"
        : "border-warning/30 bg-warning-soft text-warning";

  return (
    <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link href="/trips" className="focus-ring rounded font-medium text-muted-foreground hover:text-primary">
            Chuyến đi
          </Link>
          <span className="text-border" aria-hidden="true">
            /
          </span>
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
