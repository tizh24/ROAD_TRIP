import type { ReactNode } from "react";

/** One headline number with a caption. Shared by the sample-data screens. */
export function StatCard({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "good" | "bad" }) {
  return (
    <div className="glass p-5">
      <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl tabular-nums">{value}</p>
      {hint && <p className={`mt-1 text-xs ${tone === "bad" ? "text-destructive" : tone === "good" ? "text-success" : "text-muted-foreground"}`}>{hint}</p>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

/** Titled block with a card surface. */
export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="glass min-w-0 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg">{title}</h2>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

/** Responsive table: scrolls sideways inside its card instead of stretching the page. */
export function DataTable({ head, children }: { head: readonly string[]; children: ReactNode }) {
  return (
    <div className="scroll-x -mx-1">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead>
          <tr className="border-b font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">
            {head.map((label) => (
              <th key={label} scope="col" className="px-1 py-2 font-normal">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">{children}</tbody>
      </table>
    </div>
  );
}

export const cell = "px-1 py-3 align-middle";

/** Thin horizontal meter, e.g. budget spent. */
export function Meter({ value, label }: { value: number; label: string }) {
  return (
    <div role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
    </div>
  );
}
