import type { ReactNode } from "react";
import { Compass, KeyRound, LockKeyhole, Unplug } from "lucide-react";
import { editorialFonts } from "@/lib/editorial-fonts";

/** What kind of dead end the visitor hit. Picks the icon and the little road drawing. */
export type StatusTone = "lost" | "locked" | "signin" | "broken";

const icons = { lost: Compass, locked: LockKeyhole, signin: KeyRound, broken: Unplug } as const;

interface StatusPageProps {
  tone: StatusTone;
  /** Status code, e.g. "404". Shown large; omit for errors that have no code. */
  code?: string;
  /** Small mono line above the title, e.g. "Không tìm thấy". */
  kicker: string;
  title: string;
  description: string;
  /** Support reference (error digest) so a report can be matched to server logs. */
  reference?: string;
  /** Inside an app shell: fills the content area instead of the whole screen. */
  embedded?: boolean;
  children: ReactNode;
}

/** A dashed road that ends where the trip stopped: a pin for "lost", a barrier for "locked", and so on. */
function Road({ tone }: { tone: StatusTone }) {
  return (
    <svg viewBox="0 0 420 220" className="h-auto w-full max-w-md text-primary" fill="none" aria-hidden="true">
      <path d="M24 188 C 96 188, 92 96, 170 104 S 270 176, 316 92" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9" opacity="0.55" />
      <circle cx="24" cy="188" r="7" fill="currentColor" opacity="0.9" />
      {tone === "lost" && (
        <g transform="translate(316 92)">
          <circle r="22" fill="currentColor" opacity="0.12" />
          <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {tone === "locked" && (
        <g transform="translate(316 92)">
          <rect x="-26" y="-6" width="52" height="12" rx="3" fill="currentColor" opacity="0.9" />
          <path d="M-18 -6 L-8 6 M-2 -6 L8 6 M14 -6 L24 6" stroke="var(--background)" strokeWidth="3" />
        </g>
      )}
      {tone === "signin" && (
        <g transform="translate(316 92)">
          <circle r="22" fill="currentColor" opacity="0.12" />
          <circle r="7" stroke="currentColor" strokeWidth="3" />
          <path d="M7 0 H20 M15 0 V7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {tone === "broken" && (
        <g transform="translate(316 92)">
          <circle r="22" fill="currentColor" opacity="0.12" />
          <path d="M-12 4 L-3 -8 L3 2 L12 -10" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * Designed dead-end screens for 401, 403, 404 and failures. Buttons are plain links (see StatusButton) so the same page
 * also works inside global-error, where the router is gone.
 */
export default function StatusPage({ tone, code, kicker, title, description, reference, embedded = false, children }: StatusPageProps) {
  const Icon = icons[tone];
  const body = (
    <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
      <div className="space-y-6">
        <p className="kicker inline-flex items-center gap-2 !text-muted-foreground">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {code ? <span className="tabular-nums">{code}</span> : null}
          {code ? <span aria-hidden="true">·</span> : null}
          {kicker}
        </p>
        <h1 className="font-serif text-4xl font-normal leading-[1.1] text-foreground sm:text-5xl">{title}</h1>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">{description}</p>
        <div className="flex flex-col gap-3 pt-1 sm:flex-row">{children}</div>
        {reference ? (
          <p className="font-mono text-xs text-muted-foreground">
            Mã tham chiếu: <span className="select-all">{reference}</span>
          </p>
        ) : null}
      </div>
      <div className="relative hidden lg:block">
        {code ? (
          <span className="pointer-events-none absolute -top-16 right-0 select-none font-serif text-[9rem] italic leading-none tabular-nums text-primary/10" aria-hidden="true">
            {code}
          </span>
        ) : null}
        <Road tone={tone} />
      </div>
    </div>
  );

  if (embedded) {
    return (
      <section className="flex flex-1 items-center">
        {body}
      </section>
    );
  }

  return (
    <div className={`editorial ${editorialFonts} app-ambient flex min-h-dvh flex-col text-foreground`}>
      <div className="app-ambient-blobs" aria-hidden="true" />
      <header className="mx-auto flex w-full max-w-6xl items-center px-6 pt-6">
        {/* A plain link on purpose: this page also renders in global-error, where the router no longer exists. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="font-serif text-2xl font-bold tracking-tight">
          Tripz<span className="text-primary">.</span>
        </a>
      </header>
      <main id="main-content" className="flex flex-1 items-center">
        {body}
      </main>
    </div>
  );
}

const base =
  "inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const look = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-border bg-card/70 text-foreground hover:bg-muted",
} as const;

/** Pill button for status pages: a plain link, or a button when `onClick` is given. */
export function StatusButton({ href, onClick, variant = "primary", children }: { href?: string; onClick?: () => void; variant?: keyof typeof look; children: ReactNode }) {
  if (href) {
    return (
      <a href={href} className={`${base} ${look[variant]}`}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={`${base} ${look[variant]}`}>
      {children}
    </button>
  );
}
