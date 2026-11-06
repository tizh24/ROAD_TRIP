"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clonePublicTrip } from "@/features/trip-planning/api/public-trips";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";

type PublicTripDetail = {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  budgetAmount: number;
  currency: string;
  days: readonly {
    id: string;
    date: string;
    dayIndex: number;
    stops: readonly { id: string; name: string; address: string }[];
  }[];
};

type TripDetailViewProps = { isAuthenticated: boolean; trip: PublicTripDetail };

export default function TripDetailView({
  isAuthenticated,
  trip,
}: TripDetailViewProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const clone = async () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/trip/${trip.id}`)}`);
      return;
    }

    try {
      setBusy(true);
      setError(undefined);
      const copy = await clonePublicTrip(trip.id, crypto.randomUUID());
      router.push(`/planner/${copy.id}`);
    } catch (cause) {
      setError(
        cause instanceof GatewayApiError
          ? cause.message
          : "Không thể tạo bản sao lúc này.",
      );
      setBusy(false);
    }
  };

  return (
    <div className="page-stack mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-[var(--space-section)]">
      <header className="glass flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 max-w-3xl space-y-1.5">
          <Link href="/explore" className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-primary-ink hover:underline">
            <ArrowLeft aria-hidden="true" className="size-3.5" /> Khám phá lộ trình
          </Link>
          <h1 className="text-title text-balance">{trip.title}</h1>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{trip.description ?? "Chưa có mô tả cho lộ trình này."}</p>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Thời gian</dt>
              <dd className="tabular-nums">
                {trip.startDate} – {trip.endDate}
              </dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Số ngày</dt>
              <dd>{trip.days.length} ngày trong lịch trình</dd>
            </div>
          </dl>
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <Button type="button" size="lg" disabled={busy} onClick={() => void clone()}>
            <Copy aria-hidden="true" />
            {busy ? "Đang tạo bản sao…" : isAuthenticated ? "Clone lộ trình" : "Đăng nhập để clone"}
          </Button>
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="min-w-0 space-y-4">
          <div>
            <h2 className="text-sm font-bold">Lịch trình theo ngày</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Các điểm dừng công khai được sắp theo nhịp di chuyển của chuyến đi.</p>
          </div>

          {trip.days.length === 0 ? (
            <div className="glass border-dashed px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">Lộ trình này chưa có điểm dừng công khai.</p>
            </div>
          ) : (
            <ol className="grid gap-4 md:grid-cols-2">
              {trip.days.map((day) => (
                <li key={day.id} className="glass min-w-0 space-y-3 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-sm font-bold text-primary-ink">Ngày {day.dayIndex}</h3>
                    <p className="text-xs tabular-nums text-muted-foreground">{day.date}</p>
                  </div>
                  {day.stops.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Chưa có điểm dừng được công khai trong ngày này.</p>
                  ) : (
                    <ol className="relative space-y-2 pl-6 before:absolute before:top-3 before:bottom-3 before:left-2.5 before:w-0.5 before:bg-primary/25 before:content-['']">
                      {day.stops.map((stop, index) => (
                        <li key={stop.id} className="relative rounded-xl border border-border/70 bg-muted/60 p-3">
                          <span
                            aria-hidden="true"
                            className="absolute top-3 -left-[1.85rem] grid size-5 place-items-center rounded-full border-2 border-card bg-primary text-[0.625rem] font-bold text-primary-foreground"
                          >
                            {index + 1}
                          </span>
                          <h4 className="text-sm font-semibold">{stop.name}</h4>
                          <p className="mt-0.5 text-xs text-muted-foreground">{stop.address}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          )}
        </article>

        <aside aria-labelledby="clone-trip-heading" className="glass h-fit space-y-3 p-5 lg:sticky lg:top-24">
          <h2 id="clone-trip-heading" className="text-sm font-bold">
            Đưa cung đường này vào chuyến đi của bạn
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Bản sao được tạo dưới dạng hành trình riêng tư để bạn điều chỉnh điểm dừng, thời gian và ngân sách.
          </p>
          <div className="rounded-xl border border-primary/20 bg-primary-soft/70 p-3.5">
            <p className="text-xs text-muted-foreground">Ngân sách dự kiến</p>
            <p className="text-lg font-bold tabular-nums text-primary-ink">
              {trip.budgetAmount.toLocaleString("vi-VN")} {trip.currency}
            </p>
          </div>
          <Button type="button" size="lg" disabled={busy} onClick={() => void clone()} className="w-full">
            {busy ? "Đang tạo bản sao…" : isAuthenticated ? "Clone lộ trình" : "Đăng nhập để clone"}
            <ArrowRight aria-hidden="true" />
          </Button>
        </aside>
      </div>
    </div>
  );
}
