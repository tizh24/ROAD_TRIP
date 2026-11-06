import type { ReactNode } from "react";
import { Construction } from "lucide-react";

/**
 * Honest "not connected yet" module (workbench HonestModulePlaceholder): says which service is missing,
 * what the screen will hold and lists planned items. Never shows sample numbers or charts.
 */
export default function ModulePlaceholder({
  shellName,
  service,
  title,
  summary,
  plannedItems,
  children,
}: {
  shellName: string;
  service: string;
  title: string;
  summary: string;
  plannedItems: readonly string[];
  children?: ReactNode;
}) {
  return (
    <section className="glass space-y-4 border-dashed p-6" aria-labelledby="module-placeholder-title">
      <div className="flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-primary-soft text-primary">
          <Construction className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.6875rem] font-bold tracking-wider text-primary-ink uppercase">{shellName}</span>
            <span className="rounded-lg border border-warning/30 bg-warning-soft px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-warning">
              Dịch vụ: {service}
            </span>
          </div>
          <h2 id="module-placeholder-title" className="text-sm font-bold">
            {title}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{summary}</p>
        </div>
      </div>

      {plannedItems.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-3" aria-label="Hạng mục dự kiến">
          {plannedItems.map((item, index) => (
            <li key={item} className="space-y-1 rounded-xl border border-border/80 bg-card p-3.5 text-xs">
              <span className="font-mono text-[0.625rem] text-muted-foreground">Hạng mục dự kiến #{index + 1}</span>
              <p className="font-bold text-foreground">{item}</p>
            </li>
          ))}
        </ul>
      )}
      {children}
    </section>
  );
}
