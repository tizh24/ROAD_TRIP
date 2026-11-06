"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";

const areas = [
  { href: "/admin/moderation", name: "Kiểm duyệt", text: "Xem hàng đợi nội dung và xử lý theo quyền quản trị." },
  { href: "/admin/partners", name: "Đối tác", text: "Quản lý không gian và trạng thái đối tác." },
  { href: "/admin/affiliates", name: "Affiliates", text: "Theo dõi chương trình liên kết khi dữ liệu có sẵn." },
  { href: "/admin/finance", name: "Tài chính", text: "Xem dữ liệu tài chính theo quyền truy cập." },
] as const;

export default function OverviewPanel() {
  return (
    <WorkspacePage eyebrow="Admin Console" title="Bảng điều hành" description="Đi tới đúng không gian tác nghiệp. Chỉ dữ liệu được kết nối và được cấp quyền mới hiển thị tại từng khu vực.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {areas.map(({ href, name, text }) => (
          <li key={href} className="glass transition-all hover:border-primary/40 hover:shadow-float">
            <Link href={href} className="focus-ring flex min-h-20 items-center justify-between gap-6 rounded-xl px-5 py-4 transition-colors hover:bg-primary-soft/60">
              <span>
                <span className="block text-sm font-bold">{name}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">Cấu hình vận hành và quyền truy cập nằm trong Settings.</p>
    </WorkspacePage>
  );
}
