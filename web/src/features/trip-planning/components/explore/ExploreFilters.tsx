import { Search } from "lucide-react";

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

/** Editorial header of /explore: kicker, serif title, destination search and budget pills. */
export default function ExploreFilters({ search, budgetTier, onSearch, onBudgetTier }: { search: string; budgetTier: BudgetTier; onSearch: (value: string) => void; onBudgetTier: (tier: BudgetTier) => void }) {
  return (
    <header className="space-y-10">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-serif text-4xl font-normal text-brand-charcoal sm:text-6xl">Chọn một hướng đi<br className="hidden sm:block" /> để bắt đầu.</h1>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-brand-muted">
          Những cung đường thực tế do cộng đồng Tripz chia sẻ. Lưu một lộ trình về tài khoản để tùy chỉnh theo nhịp đi của riêng bạn.
        </p>
      </div>

      <div className="flex flex-col gap-4 border-y border-brand-border py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="explore-search" className="sr-only">Tìm điểm đến hoặc cung đường</label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-muted" />
          <input
            id="explore-search"
            name="q"
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            autoComplete="off"
            placeholder="Hà Giang, biển miền Trung, đèo…"
            className="h-12 w-full rounded-full border border-brand-border bg-card/70 pl-11 pr-4 text-sm text-brand-charcoal outline-none transition-colors placeholder:text-brand-muted focus:border-brand-orange focus:bg-card focus:ring-2 focus:ring-brand-orange/20"
          />
        </div>
        <fieldset className="min-w-0">
          <legend className="sr-only">Ngân sách</legend>
          <div className="flex flex-wrap gap-2">
            {budgetTiers.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={budgetTier === key}
                onClick={() => onBudgetTier(key)}
                className={`min-h-11 rounded-full border px-5 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange ${
                  budgetTier === key
                    ? "border-foreground bg-foreground text-background"
                    : "border-brand-border text-brand-charcoal hover:border-brand-charcoal"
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
