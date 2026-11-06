import { formatPricing, money, type BookFormat } from "./book-pricing";

/** Step 1: choose between PDF, softcover and hardcover. */
export default function FormatPicker({ value, onChange }: { value: BookFormat; onChange: (format: BookFormat) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-bold">1. Chọn định dạng xuất bản</legend>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(Object.keys(formatPricing) as BookFormat[]).map((key) => {
          const item = formatPricing[key];
          return (
            <label
              key={key}
              className="flex cursor-pointer flex-col rounded-xl border border-border/80 bg-muted/60 p-4 transition-all hover:bg-card has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary-ink has-[:checked]:shadow-xs has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
            >
              <input type="radio" name="book-format" value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
              <span className="text-sm font-medium">{item.label}</span>
              <span className="mt-2 text-xl tabular-nums">{money(item.price)}</span>
              <span className="mt-1 text-xs leading-snug opacity-70">{item.desc}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
