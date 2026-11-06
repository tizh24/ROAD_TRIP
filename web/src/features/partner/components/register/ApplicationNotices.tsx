import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PartnerApplication } from "@/features/partner/api/partner";

export function ApprovedNotice({ application }: { application: PartnerApplication }) {
  return (
    <section className="glass p-6 sm:p-8" aria-labelledby="partner-approved">
      <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
      <h2 id="partner-approved" className="mt-4 text-base font-bold tracking-tight">Tài khoản đối tác của bạn đã được kích hoạt!</h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
        Doanh nghiệp <strong className="font-medium text-foreground">{application.businessName}</strong> đã được phê duyệt chính thức. Bạn hiện có quyền truy cập đầy đủ vào trang quản lý dịch vụ và bảng số liệu.
      </p>
      <Button asChild className="mt-6 min-h-11">
        <Link href="/partner">Vào bảng điều khiển đối tác</Link>
      </Button>
    </section>
  );
}

export function PendingNotice({ application }: { application: PartnerApplication }) {
  const rows: [string, string][] = [
    ["Loại hình", application.businessType ?? ""],
    ["Email liên hệ", application.contactEmail ?? ""],
    ["Số điện thoại", application.contactPhone ?? ""],
    ["Thời điểm nộp", application.createdAt ? new Date(application.createdAt).toLocaleString("vi-VN") : "Hôm nay"],
  ];
  return (
    <section className="glass p-6 sm:p-8" aria-labelledby="partner-pending">
      <p className="inline-flex items-center gap-2 text-sm">
        <Clock className="size-4" aria-hidden="true" /> Đang xét duyệt hồ sơ
      </p>
      <h2 id="partner-pending" className="mt-2 text-base font-bold tracking-tight">Hồ sơ đối tác: {application.businessName}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Đội ngũ kiểm duyệt Tripz đang xem xét thông tin doanh nghiệp của bạn. Thời gian xử lý trung bình từ 12-24 giờ làm việc.
      </p>
      <dl className="mt-6 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">Chúng tôi sẽ gửi kết quả qua email và kích hoạt tài khoản tự động.</p>
    </section>
  );
}

export function RejectedNotice({ application }: { application: PartnerApplication }) {
  return (
    <div role="alert" className="glass flex items-start gap-3 border-destructive/30 p-5">
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div>
        <h2 className="text-base font-medium">Hồ sơ đối tác cần bổ sung thông tin</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Lý do từ ban quản trị: {application.reviewNotes || "Thông tin xác thực chưa đầy đủ. Vui lòng cập nhật lại và gửi lại hồ sơ."}
        </p>
        <p className="mt-2 text-sm">Bạn có thể chỉnh sửa thông tin bên dưới và gửi lại yêu cầu xét duyệt bất cứ lúc nào.</p>
      </div>
    </div>
  );
}
