import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import dawn from "@/assets/landing/ma-pi-leng-dawn.webp";
import { editorialFonts } from "@/lib/editorial-fonts";

interface AuthStageProps {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
}

const highlights = [
  "Lên lịch từng ngày trên một tấm bản đồ",
  "Cùng đi với bạn đồng hành, sửa chung theo thời gian thực",
  "Chia chi phí rõ ràng sau mỗi chuyến",
];

/**
 * Shared frame for every authentication page, in the landing's editorial look.
 * lg and up: a full-height photograph with the promise on top, beside a paper-coloured form column.
 * Below lg: the form column alone with a compact wordmark. min-h/dvh keep short laptops and tall phones unclipped.
 */
export default function AuthStage({ children, backHref = "/", backLabel = "Về trang chủ" }: AuthStageProps) {
  return (
    <main id="main-content" className={`editorial ${editorialFonts} bg-grain grid min-h-dvh bg-background text-foreground lg:grid-cols-2`}>
      <aside className="relative hidden overflow-hidden bg-[#1a1918] text-white lg:flex lg:flex-col lg:justify-between lg:p-[clamp(2rem,4vw,4rem)]">
        <Image src={dawn} alt="Bình minh trên đèo Mã Pí Lèng, Hà Giang" fill sizes="50vw" className="object-cover" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />

        <Link href="/" className="relative font-serif text-3xl font-bold tracking-tight">
          Tripz<span className="text-brand-orange">.</span>
        </Link>

        <div className="relative max-w-xl">
          <p className="font-serif text-4xl font-normal leading-tight xl:text-5xl">
            Cả chuyến đi, trên <em className="text-brand-orange">một tấm bản đồ.</em>
          </p>
          <ol className="mt-10 space-y-4 border-t border-white/20 pt-6">
            {highlights.map((text, index) => (
              <li key={text} className="flex items-baseline gap-4 text-sm text-white/85">
                <span className="font-mono text-xs text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative font-mono text-[0.6875rem] uppercase tracking-widest text-white/60">Mã Pí Lèng, Hà Giang · Hoach Le Dinh (CC0)</p>
      </aside>

      <section className="relative flex min-w-0 flex-col px-[var(--space-page)] pb-[var(--space-section)] pt-safe lg:px-12">
        <div className="flex min-h-20 items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-border px-4 text-xs font-semibold uppercase tracking-wider text-brand-charcoal transition-colors hover:border-brand-charcoal"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {backLabel}
          </Link>
          <Link href="/" className="font-serif text-2xl font-bold tracking-tight lg:hidden">
            Tripz<span className="text-brand-orange">.</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-6">{children}</div>
      </section>
    </main>
  );
}
