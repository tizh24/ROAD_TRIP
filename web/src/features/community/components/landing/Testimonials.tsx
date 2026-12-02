import Image from "next/image";
import { testimonials } from "./editorial-content";

/** "Góc Nhìn Lữ Khách" (hardcoded quotes, see editorial-content.ts). */
export default function Testimonials() {
  return (
    <section id="community" aria-labelledby="community-title" className="relative scroll-mt-8 overflow-hidden bg-[#1a1918] px-6 py-24 text-white lg:px-16">
      <div className="pointer-events-none absolute -right-40 -top-40 size-96 rounded-full bg-brand-orange/20 blur-3xl" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[var(--page-max)]">
        <div className="mb-16 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <h2 id="community-title" className="font-serif text-3xl font-light text-white sm:text-5xl">Góc Nhìn Lữ Khách</h2>
          </div>
          <p className="max-w-md text-sm text-white/60">Những câu chuyện truyền cảm hứng từ cộng đồng yêu dịch chuyển cùng Tripz.</p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#2c2a29]/60 p-8 transition-colors hover:border-brand-orange/50 sm:p-10">
              <blockquote className="mb-8 font-serif text-lg font-light italic leading-relaxed text-white/90 sm:text-xl">&quot;{t.text}&quot;</blockquote>
              <figcaption className="flex items-center gap-4">
                <Image src={t.img} alt={t.name} width={48} height={48} className="size-12 rounded-full border border-brand-orange object-cover" />
                <span>
                  <span className="block text-sm font-semibold text-white">{t.name}</span>
                  <span className="text-xs text-white/50">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
