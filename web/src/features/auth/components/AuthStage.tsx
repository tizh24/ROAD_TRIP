import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Map, Users, Wallet } from "lucide-react";

interface AuthStageProps {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
}

const highlights = [
  { icon: Map, text: "Lên lịch từng ngày trên một tấm bản đồ" },
  { icon: Users, text: "Cùng đi với bạn đồng hành, sửa chung theo thời gian thực" },
  { icon: Wallet, text: "Chia chi phí rõ ràng sau mỗi chuyến" },
];

/**
 * Shared frame for every authentication page.
 * lg and up: a soft brand panel beside the form. Below lg: a single column with a compact brand row.
 * Heights use dvh/min-h so short laptop screens and tall phones both fit without clipping.
 */
export default function AuthStage({ children, backHref = "/", backLabel = "Về trang chủ" }: AuthStageProps) {
  return (
    <main id="main-content" className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-brand-soft p-[clamp(2rem,4vw,4rem)] lg:flex lg:flex-col lg:justify-between"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, color-mix(in oklch, var(--brand) 35%, transparent), transparent 50%), radial-gradient(circle at 90% 95%, color-mix(in oklch, var(--teal) 18%, transparent), transparent 55%)",
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-foreground text-background">
            <Compass className="size-6" />
          </span>
          <span className="text-xl font-bold tracking-tight">Tripz</span>
        </div>

        <div className="relative max-w-lg">
          <p className="text-display">Cả chuyến đi, trên một tấm bản đồ.</p>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-base text-muted-foreground">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-card">
                  <Icon className="size-4" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-muted-foreground">Dành cho những người thích đi phượt.</p>
      </aside>

      <section className="relative flex min-w-0 flex-col px-[var(--space-page)] pb-[var(--space-section)] pt-safe">
        <div className="flex min-h-16 items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {backLabel}
          </Link>
          <span className="flex items-center gap-2 font-bold lg:hidden">
            <span className="grid size-8 place-items-center rounded-xl bg-foreground text-background">
              <Compass className="size-4" aria-hidden="true" />
            </span>
            Tripz
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-6">{children}</div>
      </section>
    </main>
  );
}
