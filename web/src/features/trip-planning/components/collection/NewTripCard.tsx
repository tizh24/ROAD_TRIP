import Link from "next/link";
import { Plus } from "lucide-react";

/** Dashed "create a trip" card shown at the end of the grid. */
export default function NewTripCard() {
  return (
    <Link
      href="/planner/new"
      className="flex h-full min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-card/60 p-6 text-center text-muted-foreground transition-all hover:bg-card hover:text-foreground"
    >
      <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Plus className="size-5" aria-hidden="true" />
      </span>
      <span className="font-semibold text-foreground">Hành trình mới</span>
      <span className="text-sm">Lên kế hoạch một chuyến đi từ đầu</span>
    </Link>
  );
}
