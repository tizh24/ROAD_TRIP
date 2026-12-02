import Image from "next/image";
import Link from "next/link";
import { destinationCards } from "./editorial-content";

/** Asymmetric photo grid from the design. Each card links to /explore?q=<place>. */
export default function Destinations() {
  return (
    <section id="destinations" aria-labelledby="destinations-title" className="scroll-mt-8 border-y border-brand-border bg-brand-cream/50 px-6 py-20 lg:px-16">
      <div className="mx-auto max-w-[var(--page-max)]">
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-brand-orange">Điểm đến</span>
            <h2 id="destinations-title" className="font-serif text-3xl font-normal text-brand-charcoal sm:text-5xl">Cảm Hứng Điểm Đến</h2>
          </div>
          <p className="max-w-md text-sm text-brand-muted">Chọn một nơi để xem các lộ trình mọi người đã đi.</p>
        </div>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {destinationCards.map((card) => (
            <li key={card.title} className={card.span}>
              <Link href={`/explore?q=${encodeURIComponent(card.q)}`} className={`zoom group relative block overflow-hidden rounded-2xl shadow-md ${card.h}`}>
                <Image src={card.img} alt={card.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" aria-hidden="true" />
                <span className="absolute inset-x-6 bottom-6 text-white">
                  <span className="text-xs font-semibold uppercase tracking-widest text-brand-orange">{card.tag}</span>
                  <span className={`mt-1 block font-serif font-normal ${card.titleCls}`}>{card.title}</span>
                  {"desc" in card && <span className="mt-2 line-clamp-2 block text-xs font-light text-white/80 sm:text-sm">{card.desc}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
