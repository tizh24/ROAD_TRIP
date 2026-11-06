import Link from "next/link";
import { Plane, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** First-run state: no trips yet. */
export default function EmptyTrips() {
  return (
    <section className="glass flex flex-col items-center gap-3 px-6 py-[clamp(2.5rem,7vw,4.5rem)] text-center">
      <span className="grid size-14 place-items-center rounded-2xl border border-primary/20 bg-primary-soft text-primary">
        <Plane className="size-7" aria-hidden="true" />
      </span>
      <h2 className="text-title">Chưa có hành trình nào</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        Tạo lịch trình, thêm điểm dừng trên bản đồ và mời bạn đồng hành cho chuyến đi đầu tiên của bạn.
      </p>
      <Button asChild size="lg" className="mt-2">
        <Link href="/planner/new">
          <Plus aria-hidden="true" />
          Tạo hành trình
        </Link>
      </Button>
    </section>
  );
}
