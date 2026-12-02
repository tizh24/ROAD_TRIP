import PlannerDemo from "./PlannerDemo";

/** The product itself: a live sample trip. Change the vehicle, days or lunch break and the plan updates. */
export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto w-full max-w-[var(--page-max)] scroll-mt-8 px-6 py-24 lg:px-16">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 id="experience-title" className="max-w-xl font-serif text-3xl font-normal text-brand-charcoal sm:text-5xl">Thử lên lịch một chuyến</h2>
        <p className="max-w-md text-sm leading-relaxed text-brand-muted sm:text-base">
          Đổi loại xe, số ngày hoặc giờ nghỉ ăn trưa, lịch và giờ đến thay đổi ngay. Đây là chuyến Hà Giang mẫu.
        </p>
      </div>
      <PlannerDemo />
    </section>
  );
}
