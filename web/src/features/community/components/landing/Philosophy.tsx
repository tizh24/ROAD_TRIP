import Image from "next/image";
import { Quote } from "lucide-react";
import maPiLeng from "@/assets/landing/ma-pi-leng-dawn.webp";
import { showSampleContent } from "@/lib/sample-content";
import { aboutQuote, stats } from "./editorial-content";

/** TODO(hardcode): the design's Unsplash "about" photo returns 404, so a local photo stands in. Replace with the intended image.
 * Brand statement + counters + offset quote card (all copy hardcoded, see editorial-content.ts). */
export default function Philosophy() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto w-full max-w-[var(--page-max)] scroll-mt-8 px-6 py-24 lg:px-16">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <span className="mb-4 block font-mono text-xs uppercase tracking-widest text-brand-orange">{"// Triết lý Tripz"}</span>
          <h2 id="about-title" className="mb-8 font-serif text-3xl font-normal leading-[1.2] text-brand-charcoal sm:text-4xl lg:text-5xl">
            &quot;Du lịch không chỉ là chuyển động cơ học giữa hai điểm đến, mà là <span className="font-semibold italic text-brand-orange">nghệ thuật cảm nhận</span> chiều sâu văn hóa và bản ngã.&quot;
          </h2>
          <div className="space-y-4 text-base font-light leading-relaxed text-brand-muted sm:text-lg">
            <p className="dropcap">Tripz sinh ra từ mong muốn xóa bỏ những lịch trình rập khuôn, gượng ép. Chúng tôi kết hợp trí tuệ nhân tạo tiên tiến với nguồn cảm hứng từ những nhà du hành bản địa thực thụ để mang lại cho bạn hành trình mang đậm dấu ấn riêng.</p>
            <p>Dù bạn tìm kiếm cảm giác tĩnh lặng giữa sương mờ Tây Bắc hay nhịp sống sôi động của biển xanh ngắt phương Nam, Tripz đồng hành để mọi khoảnh khắc của bạn đều trở thành một thiên tiểu thuyết đáng nhớ.</p>
          </div>
          {showSampleContent && (
          <dl className="mt-10 grid grid-cols-2 gap-8 border-t border-brand-border pt-10 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 text-xs uppercase tracking-wider text-brand-muted">{s.label}</dt>
                <dd className="font-serif text-3xl font-semibold text-brand-charcoal sm:text-4xl">{s.value}</dd>
              </div>
            ))}
          </dl>
          )}
        </div>
        <div className="relative lg:col-span-5">
          <div className="zoom relative z-10 h-[480px] overflow-hidden rounded-2xl shadow-2xl">
            <Image src={maPiLeng} alt="Góc nhìn lữ khách" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          {showSampleContent && (
          <div className="absolute -bottom-6 -left-6 z-20 hidden max-w-xs rounded-2xl border border-brand-border bg-brand-cream p-6 shadow-xl sm:block">
            <Quote className="mb-2 size-8 text-brand-orange" aria-hidden="true" />
            <p className="font-serif text-sm italic text-brand-slate">&quot;{aboutQuote.text}&quot;</p>
            <span className="mt-3 block text-xs font-semibold text-brand-charcoal">{aboutQuote.author}</span>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
