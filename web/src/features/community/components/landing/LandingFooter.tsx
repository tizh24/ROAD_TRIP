import Link from "next/link";
import { footerColumns, socials } from "./editorial-content";
import { photoCredits } from "./content";

/** Footer from the design. Link targets and social URLs are placeholders (see editorial-content.ts). */
export default function LandingFooter() {
  return (
    <footer className="border-t border-brand-border bg-brand-cream px-6 pb-12 pt-16 lg:px-16">
      <div className="mx-auto grid max-w-[var(--page-max)] grid-cols-1 gap-12 border-b border-brand-border/60 pb-12 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Link href="/" className="block font-serif text-3xl font-bold tracking-tight text-brand-charcoal">Tripz<span className="text-brand-orange">.</span></Link>
          <p className="max-w-sm text-sm font-light leading-relaxed text-brand-muted">Tripz giúp bạn lên lịch, đi và nhớ lại những chuyến đi phượt trên một tấm bản đồ.</p>
          <ul className="flex flex-wrap items-center gap-x-5 pt-2 text-sm text-brand-charcoal">
            {socials.map((name) => (
              <li key={name}><a href="#" className="inline-flex min-h-11 items-center transition-colors hover:text-brand-orange">{name}</a></li>
            ))}
          </ul>
        </div>
        {footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title} className={`space-y-3 ${col.span}`}>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-brand-charcoal">{col.title}</h2>
            <ul className="space-y-1 text-sm text-brand-muted">
              {col.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="inline-flex min-h-8 items-center transition-colors hover:text-brand-orange">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-[var(--page-max)] space-y-4 pt-8 text-xs text-brand-muted">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p>© 2026 Tripz Vietnam Inc. Tất cả quyền được bảo lưu.</p>
        </div>
        {/* TODO(hardcode): the photos on the page are Unsplash; the credits below are for the older local photos. */}
        <p className="leading-relaxed">
          Ảnh nội bộ:{" "}
          {photoCredits.map((credit, index) => (
            <span key={credit.page}>
              <a href={credit.page} rel="noreferrer" className="underline underline-offset-2 hover:text-brand-charcoal">{credit.title}</a> của {credit.creator} ({credit.licence}){index < photoCredits.length - 1 ? "; " : "."}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
