import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Top card of /dashboard: eyebrow, h1 and the two primary actions. */
export default function GreetingBar() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-title">Tổng quan hành trình</h1>
        <p className="mt-1 text-sm text-muted-foreground">Theo dõi lịch trình, chuẩn bị cung đường và mở chuyến tiếp theo.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button asChild variant="outline">
          <Link href="/explore">Khám phá cung đường</Link>
        </Button>
        <Button asChild>
          <Link href="/planner/new">
            <Plus aria-hidden="true" />
            Tạo chuyến đi
          </Link>
        </Button>
      </div>
    </header>
  );
}
