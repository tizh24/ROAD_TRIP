import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const areas = [
  { href: "/partner/campaigns", label: "Chiến dịch", description: "Tạo và theo dõi vị trí hiển thị khi module quảng cáo sẵn sàng." },
  { href: "/partner/analytics", label: "Phân tích", description: "Xem hiệu quả và chỉ số khi doanh nghiệp bắt đầu có dữ liệu." },
  { href: "/partner/reviews", label: "Đánh giá", description: "Theo dõi phản hồi của khách khi review được kích hoạt." },
  { href: "/partner/billing", label: "Thanh toán", description: "Quản lý hoá đơn và phương thức thanh toán khi được kết nối." },
] as const;

/** Cards linking to the other partner modules. */
export default function WorkspaceLinks() {
  return (
    <section className="mt-5" aria-labelledby="modules-title">
      <h2 id="modules-title" className="text-sm font-bold">Không gian nghiệp vụ</h2>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {areas.map(({ href, label, description }) => (
          <li key={href} className="glass transition-all hover:border-teal/40 hover:shadow-float">
            <Link href={href} className="focus-ring flex min-h-20 items-center justify-between gap-6 rounded-xl px-5 py-4 transition-colors hover:bg-primary-soft/60">
              <span>
                <span className="block text-sm font-bold">{label}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-teal" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
