import type { TripDetail } from "@/features/trip-planning/api/trip-model";

/** Day navigator pills: one per trip day, with date and stop count. */
export default function DayTabs({ days, activeIndex, onSelect }: { days: TripDetail["days"]; activeIndex: number; onSelect: (index: number) => void }) {
  return (
    <nav aria-label="Các ngày trong chuyến đi">
      <h2 className="sr-only">Lịch trình</h2>
      <div className="scroll-x flex gap-2.5 pb-1 xl:grid xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))] xl:overflow-visible">
        {days.map((day, index) => {
          const active = index === activeIndex;
          return (
            <button
              type="button"
              key={day.id}
              aria-pressed={active}
              onClick={() => onSelect(index)}
              className={`focus-ring min-w-36 shrink-0 rounded-2xl border p-3 text-left transition-all xl:min-w-0 ${
                active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "glass hover:bg-card"
              }`}
            >
              <span className="block truncate text-xs font-bold">Ngày {day.dayIndex}</span>
              <span className={`mt-0.5 block truncate text-[0.6875rem] tabular-nums ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                {day.date} · {day.stops.length} điểm
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
