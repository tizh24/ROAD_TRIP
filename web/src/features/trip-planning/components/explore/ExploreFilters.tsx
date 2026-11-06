import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export type BudgetTier = "all" | "low" | "medium" | "high";

const budgetTiers: ReadonlyArray<{ key: BudgetTier; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "low", label: "Dưới 5 triệu" },
  { key: "medium", label: "5 – 15 triệu" },
  { key: "high", label: "Trên 15 triệu" },
];

/** Does a trip budget fall inside the chosen tier? */
export function matchesBudget(amount: number, tier: BudgetTier) {
  if (tier === "low") return amount <= 5_000_000;
  if (tier === "medium") return amount >= 5_000_000 && amount <= 15_000_000;
  if (tier === "high") return amount >= 15_000_000;
  return true;
}

/** Header card of /explore: intro, destination search and budget tier pills. */
export default function ExploreFilters({ search, budgetTier, onSearch, onBudgetTier }: { search: string; budgetTier: BudgetTier; onSearch: (value: string) => void; onBudgetTier: (tier: BudgetTier) => void }) {
  return (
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
            <Input id="explore-search" value={search} onChange={(event) => onSearch(event.target.value)} className="field pl-10" placeholder="Hà Giang, biển miền Trung, đèo..." />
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
                onClick={() => onBudgetTier(key)}
                className={`focus-ring min-h-11 sm:min-h-9 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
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
  );
}
