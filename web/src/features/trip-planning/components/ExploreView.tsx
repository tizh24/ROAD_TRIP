"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listPublicTrips, type PublicTrip } from "@/features/trip-planning/api/public-trips";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import ExploreFilters, { matchesBudget, type BudgetTier } from "./explore/ExploreFilters";
import PublicTripCard from "./explore/PublicTripCard";

/** /explore: public trips with a destination search and a budget filter. */
export default function ExploreView() {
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
    <div className="page-stack mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-[var(--space-section)]">
      <ExploreFilters search={search} budgetTier={budgetTier} onSearch={setSearch} onBudgetTier={setBudgetTier} />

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
            <p role="alert" className="text-sm text-destructive">{error}</p>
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
            <h2 className="text-title">{trips.length === 0 ? "Chưa có lộ trình công khai nào" : "Không tìm thấy lộ trình phù hợp"}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {trips.length === 0 ? "Các chuyến đi được xuất bản công khai sẽ xuất hiện ở đây để bạn khám phá và clone." : "Hãy thử một từ khóa khác hoặc điều chỉnh khoảng ngân sách."}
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
