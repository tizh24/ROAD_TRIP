import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass, Layers, Map, Users } from "lucide-react";

const links = [
  { href: "/explore", label: "Khám phá điểm đến", sub: "Lịch trình công khai", icon: Compass, tone: "text-primary bg-primary-soft border-primary/20" },
  { href: "/feed", label: "Cộng đồng phượt thủ", sub: "Bài viết & lịch trình", icon: Users, tone: "text-teal bg-teal-soft border-teal/20" },
  { href: "/travel-book", label: "Sổ tay du lịch", sub: "Đặt in sách hành trình", icon: BookOpen, tone: "text-warning bg-warning-soft border-warning/20" },
  { href: "/profile/collections", label: "Bộ sưu tập của bạn", sub: "Lịch trình đã lưu", icon: Map, tone: "text-foreground bg-muted border-border" },
];

export default function QuickLinks() {
  return (
    <section className="glass space-y-3 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-wider text-foreground/80 uppercase">Lối tắt nhanh</h2>
        <Layers className="size-4 text-primary" aria-hidden="true" />
      </div>
      <ul className="space-y-2">
        {links.map(({ href, label, sub, icon: Icon, tone }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/60 p-3 text-left transition-all hover:border-primary/40 hover:bg-primary-soft/60"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg border ${tone}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold">{label}</span>
                  <span className="block truncate text-[0.625rem] text-muted-foreground">{sub}</span>
                </span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
