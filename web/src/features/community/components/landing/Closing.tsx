import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { landingRoutes } from "./content";

/** Final call to action: start a trip, or look at other people's routes first. */
export default function Closing() {
  return (
    <section aria-labelledby="closing-title" className="mx-auto w-full max-w-[var(--page-max)] px-6 py-24 lg:px-16">
      <div className="rounded-3xl bg-[#1a1918] p-8 text-white sm:p-14 lg:p-20">
        <div className="max-w-3xl space-y-6">
          <h2 id="closing-title" className="font-serif text-3xl font-normal leading-tight sm:text-5xl">
            Dựng chuyến đi đầu tiên của bạn.
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-white/70">Tạo tài khoản, thêm vài điểm dừng và xem lịch trình hiện ra trên bản đồ. Muốn tham khảo trước, hãy xem các lộ trình người khác đã chia sẻ.</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
            <Link href={landingRoutes.plan} className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg">
              Tạo chuyến đi
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link href={landingRoutes.explore} className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 decoration-white/40 transition-colors hover:decoration-white">
              Xem lộ trình của người khác
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
