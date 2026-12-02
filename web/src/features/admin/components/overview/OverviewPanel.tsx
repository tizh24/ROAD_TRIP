"use client";
import Link from "next/link";
import { ArrowUpRight, CreditCard, Link2, ShieldAlert, Users, type LucideIcon } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";

const areas: readonly { href: string; name: string; text: string; icon: LucideIcon; tag: "Live" | "Mẫu" }[] = [
  { href: "/admin/moderation", name: "Kiểm duyệt", text: "Xem hàng đợi nội dung và xử lý theo quyền quản trị.", icon: ShieldAlert, tag: "Live" },
  { href: "/admin/partners", name: "Đối tác", text: "Quản lý không gian và trạng thái đối tác.", icon: Users, tag: "Live" },
  { href: "/admin/affiliates", name: "Affiliates", text: "Theo dõi chương trình liên kết khi dữ liệu có sẵn.", icon: Link2, tag: "Mẫu" },
  { href: "/admin/finance", name: "Tài chính", text: "Xem dữ liệu tài chính theo quyền truy cập.", icon: CreditCard, tag: "Mẫu" },
];

export default function OverviewPanel() {
  return (
    <WorkspacePage eyebrow="Admin Console" title="Bảng điều hành" description="Đi tới đúng không gian tác nghiệp. Chỉ dữ liệu được kết nối và được cấp quyền mới hiển thị tại từng khu vực.">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {areas.map(({ href, name, text, icon: Icon, tag }) => (
          <li key={href} className="glass flex transition-all hover:border-primary/40 hover:shadow-float">
            <Link href={href} className="focus-ring group flex min-h-44 w-full flex-col justify-between gap-8 rounded-xl p-5 transition-colors hover:bg-primary-soft/60">
              <span className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-ink">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className={`rounded-sm px-1.5 py-0.5 text-[0.6875rem] ${tag === "Live" ? "bg-primary/15 font-bold text-primary-ink" : "bg-muted text-muted-foreground"}`}>{tag}</span>
              </span>
              <span>
                <span className="flex items-center justify-between gap-3">
                  <span className="font-serif text-xl">{name}</span>
                  <ArrowUpRight className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">Cấu hình vận hành và quyền truy cập nằm trong Settings.</p>
    </WorkspacePage>
  );
}
