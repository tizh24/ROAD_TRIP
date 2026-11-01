import type { ReactNode } from "react";

/** Page frame for every signed-in screen: one h1, a short lead, then the content. Fluid at every width. */
export function WorkspacePage({
  title,
  description,
  status,
  children,
}: {
  title: string;
  description: string;
  status?: string;
  children: ReactNode;
}) {
  return (
    <div className="page-container page-stack py-[var(--space-section)]">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-title">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        {status && <p className="w-fit shrink-0 text-sm text-muted-foreground">{status}</p>}
      </header>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Honest empty state: says what is missing and when it will appear. No sample data. */
export function EmptyWorkspace({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-[clamp(2rem,6vw,4rem)] text-center">
      <h2 className="text-title">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}
