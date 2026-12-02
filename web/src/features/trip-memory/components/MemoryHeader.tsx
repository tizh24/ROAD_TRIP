import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TripDetail, TripMemory } from "@/features/trip-planning/api/trip-model";

/** Header of /memory/[id]: back link, title, dates, summary and the travel-book action. */
export default function MemoryHeader({ trip, memory }: { trip: TripDetail; memory: TripMemory }) {
  const visibilityLabel = memory.visibility === "PUBLISHED" ? "Công khai" : memory.visibility === "UNLISTED" ? "Có liên kết" : "Riêng tư";
  return (
    <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0 space-y-1">
        <Link href="/dashboard" className="focus-ring inline-flex items-center gap-1 rounded text-xs font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Về danh sách chuyến đi
        </Link>
        <p className="text-xs font-semibold text-primary-ink">Kỷ niệm hành trình · {visibilityLabel}</p>
        <h1 className="text-title break-words">{memory.title || trip.title}</h1>
        <p className="text-xs tabular-nums text-muted-foreground">
          {trip.startDate} → {trip.endDate} · {trip.days.length} ngày khám phá
        </p>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {memory.summary || trip.description || "Hành trình trọn vẹn với những khoảnh khắc đáng nhớ cùng bạn bè."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button asChild variant="outline">
          <Link href={`/road/${trip.id}`}>Xem lộ trình đi đường</Link>
        </Button>
        <Button asChild className="bg-foreground text-background hover:bg-foreground/90">
          <Link href={`/travel-book/${trip.id}`}>
            <BookOpen aria-hidden="true" /> Xuất sách hành trình
          </Link>
        </Button>
      </div>
    </header>
  );
}
