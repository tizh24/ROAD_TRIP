import type { ReactNode } from "react";

/**
 * Page frame for every signed-in screen: one clear title row and its working content.
 * The shell supplies the sidebar; below lg the frame supplies its own gutters.
 */
export function WorkspacePage({
  title,
  description,
  status,
  actions,
  eyebrow,
  children,
}: {
  title: string;
  description: string;
  status?: string;
  actions?: ReactNode;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <div className="page-stack flex-1 px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="kicker mb-1.5 !text-muted-foreground">{eyebrow}</p>}
          <h1 className="text-title">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {status && <p className="w-fit text-sm text-muted-foreground">{status}</p>}
          {actions}
        </div>
      </header>
      {/* The last block (an empty state, the main panel) grows to the bottom of the viewport instead of leaving a void under it. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col [&>*:last-child]:flex-1">{children}</div>
    </div>
  );
}

/** Honest empty state: says what is missing and when it will appear. No sample data. */
export function EmptyWorkspace({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <section className="glass flex flex-col items-center justify-center border-dashed px-6 py-[clamp(2rem,6vw,4rem)] text-center">
      <h2 className="text-title">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}
