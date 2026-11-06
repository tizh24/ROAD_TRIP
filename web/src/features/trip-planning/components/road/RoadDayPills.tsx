import type { TripDetail } from "@/features/trip-planning/api/trip-model";

export default function RoadDayPills({ days, activeIndex, onSelect }: { days: TripDetail["days"]; activeIndex: number; onSelect: (index: number) => void }) {
  return (
    <nav aria-label="Chọn ngày hành trình" className="scroll-x flex gap-2.5 pb-1">
      {days.map((day, index) => (
        <button
          type="button"
          key={day.id}
          aria-pressed={index === activeIndex}
          onClick={() => onSelect(index)}
          className={`focus-ring min-w-32 shrink-0 rounded-2xl border p-3 text-left transition-all ${
            index === activeIndex ? "border-primary bg-primary text-primary-foreground shadow-sm" : "glass hover:bg-card"
          }`}
        >
          <span className="block text-xs font-bold">Ngày {day.dayIndex}</span>
          <span className={`block text-[0.6875rem] tabular-nums ${index === activeIndex ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{day.date}</span>
        </button>
      ))}
    </nav>
  );
}
