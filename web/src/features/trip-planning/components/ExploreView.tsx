"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { listPublicTrips, type PublicTrip } from "@/features/trip-planning/api/public-trips";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { useEmbedded } from "@/components/shell/BrowseFrame";
import ExploreFilters, { matchesBudget, type BudgetTier } from "./explore/ExploreFilters";
import PublicTripCard from "./explore/PublicTripCard";

/** /explore: public trips with a destination search and a budget filter. */
export default function ExploreView() {
  const embedded = useEmbedded();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get("q") ?? searchParams.get("destination") ?? "";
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
      setError(cause instanceof GatewayApiError ? cause.message : "Không tải được lộ trình.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase();
    return trips.filter((trip) => {
      if (query && !trip.title.toLowerCase().includes(query) && !(trip.description?.toLowerCase().includes(query) ?? false)) return false;
      return matchesBudget(trip.budgetAmount, budgetTier);
    });
  }, [budgetTier, search, trips]);

  const resetFilters = () => {
    setSearch("");
    setBudgetTier("all");
  };
  const hasActiveFilters = Boolean(search) || budgetTier !== "all";

  return (
    <div className={`mx-auto w-full space-y-12 ${embedded ? "px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0" : "max-w-[var(--page-max)] px-6 pb-24 pt-28 lg:px-16"}`}>
      <ExploreFilters search={search} budgetTier={budgetTier} onSearch={setSearch} onBudgetTier={setBudgetTier} />

      <section aria-labelledby="explore-results" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="explore-results" className="text-xs font-normal">
            <span className="font-mono uppercase tracking-widest text-brand-muted">
              Kết quả
              {!loading && <span className="ml-2 tabular-nums text-brand-charcoal">{String(filteredTrips.length).padStart(2, "0")}</span>}
            </span>
          </h2>
          {hasActiveFilters && (
            <button type="button" onClick={resetFilters} className="min-h-11 text-xs font-semibold uppercase tracking-wider text-brand-charcoal underline-offset-4 hover:text-brand-orange hover:underline">
              Đặt lại bộ lọc
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="flex flex-col items-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/50 px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-normal text-brand-charcoal sm:text-3xl">Chưa tải được lộ trình</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-muted">{error}</p>
            <button type="button" onClick={() => void load()} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg">
              <RefreshCw className="size-4" aria-hidden="true" /> Thử lại
            </button>
          </div>
        )}

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Đang tải lộ trình">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="min-h-80 rounded-2xl bg-brand-cream" />
            ))}
          </div>
        )}

        {!loading && !error && filteredTrips.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/50 px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-normal text-brand-charcoal sm:text-3xl">{trips.length === 0 ? "Chưa có lộ trình công khai nào" : "Không tìm thấy lộ trình phù hợp"}</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-muted">
              {trips.length === 0 ? "Các chuyến đi được xuất bản công khai sẽ xuất hiện ở đây để bạn khám phá và sao chép." : "Hãy thử một từ khóa khác hoặc điều chỉnh khoảng ngân sách."}
            </p>
            {trips.length > 0 && (
              <button type="button" onClick={resetFilters} className="mt-8 inline-flex min-h-12 items-center rounded-full border border-brand-charcoal px-7 text-xs font-semibold uppercase tracking-wider text-brand-charcoal transition-colors hover:bg-foreground hover:text-background">
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredTrips.length > 0 && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTrips.map((trip) => (
              <li key={trip.id} className="min-w-0">
                <PublicTripCard trip={trip} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
