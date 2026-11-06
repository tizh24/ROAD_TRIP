import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import haiVan from "@/assets/landing/hai-van-pass.webp";
import { landingRoutes } from "./content";

/** First screen: a glass card on the sky wash, copy on the left and a real road photograph on the right. */
export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="px-3 pt-24 pb-6 sm:px-5 md:pt-28">
      <div className="glass mx-auto grid w-full max-w-[var(--content-max)] items-center gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        <div className="space-y-5 lg:col-span-7">
          <span className="inline-flex rounded-lg border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-ink">
            Lập kế hoạch &amp; đồng hành cùng đội xe
          </span>
          <h1 id="hero-title" className="text-display text-balance">
            Lên lịch cả chuyến đi trên một tấm bản đồ.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Thêm điểm dừng, chia theo ngày và cùng bạn đồng hành chỉnh sửa. Dành cho xe máy, ô tô và camper khắp Việt Nam.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={landingRoutes.plan}>Bắt đầu lên kế hoạch</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href={landingRoutes.explore}>
                Khám phá lộ trình <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/80 shadow-sm lg:col-span-5">
          <Image
            src={haiVan}
            alt="Đèo Hải Vân uốn lượn ven biển"
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
