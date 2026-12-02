import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { img } from "./editorial-content";
import { landingRoutes } from "./content";

/** Hero: one promise, one sentence of detail, one main action. */
export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto flex w-full max-w-[var(--page-max)] flex-col px-4 pb-16 pt-28 sm:px-6 lg:px-12">
      <div className="group relative h-[calc(100svh-9rem)] min-h-[480px] w-full overflow-hidden rounded-2xl shadow-2xl md:rounded-3xl">
        <Image src={img.hero} alt="Mù Căng Chải - Việt Nam" fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="scale-105 object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-100" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" aria-hidden="true" />
        <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 text-white sm:p-10 md:p-16">
          <div className="max-w-3xl">
            <h1 id="hero-title" className="mb-5 font-serif text-4xl font-normal leading-[1.1] sm:text-5xl md:text-6xl lg:text-7xl">
              Lên lịch cả chuyến đi trên một tấm bản đồ.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
              Chọn các điểm dừng, loại xe và số ngày. Tripz tính quãng đường, giờ đến và chia lịch theo từng ngày.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href={landingRoutes.plan} className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg">
                Tạo chuyến đi
                <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" aria-hidden="true" />
              </Link>
              <a href="#experience" className="inline-flex min-h-11 items-center text-sm font-medium text-white underline underline-offset-4 decoration-white/40 transition-colors hover:decoration-white">
                Thử lên lịch một chuyến mẫu
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
