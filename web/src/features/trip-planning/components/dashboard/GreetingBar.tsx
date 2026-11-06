import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Top card of /dashboard: eyebrow, h1 and the two primary actions. */
export default function GreetingBar() {
  return (
    <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-semibold text-primary-ink">
          <Compass className="size-3.5" aria-hidden="true" />
          Không gian điều hành chuyến đi
        </p>
        <h1 className="text-title mt-0.5">Tổng quan hành trình</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button asChild variant="secondary">
          <Link href="/explore">Khám phá cung đường</Link>
        </Button>
        <Button asChild>
          <Link href="/planner/new">
            <Plus aria-hidden="true" />
            Tạo chuyến mới
          </Link>
        </Button>
      </div>
    </header>
  );
}
