"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  listPublicTrips,
  type PublicTrip,
} from "@/features/trip-planning/api/public-trips";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { coverFor } from "./trip-display";

type BudgetTier = "all" | "low" | "medium" | "high";

const budgetTiers: ReadonlyArray<{ key: BudgetTier; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "low", label: "Dưới 5 triệu" },
  { key: "medium", label: "5 – 15 triệu" },
  { key: "high", label: "Trên 15 triệu" },
];

function calculateDays(start: string, end: string): number {
  const diff =
    Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
  return Math.max(1, Math.round(diff / 86_400_000) + 1);
}

export default function ExploreView() {
  const searchParams = useSearchParams();
  const queryParam =
    searchParams.get("q") ?? searchParams.get("destination") ?? "";
  const [trips, setTrips] = useState<readonly PublicTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [search, setSearch] = useState(queryParam);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("all");

  useEffect(() => {
    if (queryParam) {
      const timer = window.setTimeout(() => setSearch(queryParam), 0);
      return () => window.clearTimeout(timer);
    }
  }, [queryParam]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      setTrips(await listPublicTrips());
    } catch (cause) {
      setError(
        cause instanceof GatewayApiError
          ? cause.message
          : "Không tải được lộ trình.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const filteredTrips = useMemo(
    () =>
      trips.filter((trip) => {
        if (search.trim()) {
          const query = search.trim().toLowerCase();
          if (
            !trip.title.toLowerCase().includes(query) &&
            !(trip.description?.toLowerCase().includes(query) ?? false)
          )
            return false;
        }
        if (budgetTier === "low" && trip.budgetAmount > 5_000_000) return false;
        if (
          budgetTier === "medium" &&
          (trip.budgetAmount < 5_000_000 || trip.budgetAmount > 15_000_000)
        )
          return false;
        if (budgetTier === "high" && trip.budgetAmount < 15_000_000)
          return false;
        return true;
      }),
    [budgetTier, search, trips],
  );

  const resetFilters = () => {
    setSearch("");
    setBudgetTier("all");
  };
  const hasActiveFilters = Boolean(search) || budgetTier !== "all";

  return (
    <div className="page-stack mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-[var(--space-section)]">
      <header className="glass flex flex-col gap-5 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-ink">Khám phá lịch trình công khai</p>
          <h1 className="text-title mt-0.5 max-w-3xl text-balance">Chọn một hướng đi để bắt đầu.</h1>
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
            Những cung đường thực tế do cộng đồng Tripz chia sẻ. Lưu một lộ trình về tài khoản để tùy chỉnh theo nhịp đi của riêng bạn.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <label htmlFor="explore-search" className="mb-1.5 block text-xs font-semibold">
              Tìm điểm đến hoặc cung đường
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="explore-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="field pl-10"
                placeholder="Hà Giang, biển miền Trung, đèo..."
              />
            </div>
          </div>
          <fieldset className="min-w-0">
            <legend className="mb-1.5 text-xs font-semibold">Ngân sách</legend>
            <div className="inline-flex flex-wrap gap-1 rounded-xl border bg-muted p-1">
              {budgetTiers.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={budgetTier === key}
                  onClick={() => setBudgetTier(key)}
                  className={`focus-ring min-h-9 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    budgetTier === key ? "bg-card text-primary-ink shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </header>

      <section aria-labelledby="explore-results" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="explore-results" className="text-sm font-bold">
            Lộ trình công khai
            {!loading && <span className="ml-2 text-xs font-normal tabular-nums text-muted-foreground">{filteredTrips.length}</span>}
          </h2>
          {hasActiveFilters && (
            <Button type="button" variant="link" onClick={resetFilters} className="px-0">
              Đặt lại bộ lọc
            </Button>
          )}
        </div>

        {error && (
          <div className="glass border-destructive/30 px-5 py-7 sm:px-7">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            <Button type="button" onClick={() => void load()} className="mt-5">
              <RefreshCw aria-hidden="true" /> Thử lại
            </Button>
          </div>
        )}

        {loading && (
          <div className="auto-grid" aria-busy="true" aria-label="Đang tải lộ trình">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="aspect-[4/3] rounded-2xl" />
            ))}
          </div>
        )}

        {!loading && !error && filteredTrips.length === 0 && (
          <div className="glass flex flex-col items-center border-dashed px-6 py-14 text-center">
            <h2 className="text-title">
              {trips.length === 0 ? "Chưa có lộ trình công khai nào" : "Không tìm thấy lộ trình phù hợp"}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {trips.length === 0
                ? "Các chuyến đi được xuất bản công khai sẽ xuất hiện ở đây để bạn khám phá và clone."
                : "Hãy thử một từ khóa khác hoặc điều chỉnh khoảng ngân sách."}
            </p>
            {trips.length > 0 && (
              <Button type="button" onClick={resetFilters} className="mt-6">
                Xóa bộ lọc
              </Button>
            )}
          </div>
        )}

        {!loading && !error && filteredTrips.length > 0 && (
          <ul className="auto-grid">
            {filteredTrips.map((trip) => {
              const days = calculateDays(trip.startDate, trip.endDate);
              return (
                <li key={trip.id} className="min-w-0">
                  <Link
                    href={`/trip/${trip.id}`}
                    className="focus-ring group glass flex h-full flex-col overflow-hidden transition-all hover:border-primary/40 hover:shadow-float"
                  >
                    <span className="relative block aspect-[16/9]" style={{ backgroundImage: coverFor(trip.id) }}>
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                      <span className="absolute top-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 text-[0.6875rem] font-bold text-slate-900">{days} ngày</span>
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-4">
                      <span className="line-clamp-2 text-sm font-bold">{trip.title}</span>
                      <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {trip.description ?? "Lộ trình khám phá tự do và trải nghiệm bản địa."}
                      </span>
                      <span className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-xs">
                        <span className="font-bold tabular-nums">
                          {trip.budgetAmount.toLocaleString("vi-VN")} {trip.currency}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-primary-soft px-2.5 py-1.5 font-semibold text-primary-ink">
                          Xem lộ trình <ArrowUpRight aria-hidden="true" className="size-3.5" />
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
