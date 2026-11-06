import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface StatusPageProps {
  /** Short status code or label shown in muted type above the title, e.g. "404". */
  code?: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Full-screen state for 401, 403, 404 and errors: a centred glass card on the sky wash. */
export default function StatusPage({ code, title, description, children }: StatusPageProps) {
  return (
    <main id="main-content" className="app-ambient flex min-h-dvh items-center justify-center p-6">
      <div className="app-ambient-blobs" aria-hidden="true" />
      <div className="glass w-full max-w-md space-y-5 p-8 text-center shadow-md">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-primary/20 bg-primary-soft text-primary">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          {code ? <p className="font-mono text-xs font-semibold text-primary-ink tabular-nums">{code}</p> : null}
          <h1 className="text-title">{title}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
      </div>
    </main>
  );
}
