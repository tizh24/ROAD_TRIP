import Link from "next/link";
import { ArrowLeft, CreditCard, Receipt } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";

export const metadata = { title: "Thanh toán và hoá đơn" };

export default function ProfileBillingPage() {
  return (
    <WorkspacePage
      eyebrow="Tài khoản"
      title="Thanh toán & hoá đơn"
      description="Chưa có cổng thanh toán hoặc gói trả phí nào được kích hoạt trong sản phẩm hiện tại."
      actions={
        <Link href="/profile" className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Hồ sơ
        </Link>
      }
    >
      <section aria-labelledby="billing-status" className="glass max-w-3xl space-y-4 p-5">
        <div>
          <h2 id="billing-status" className="text-sm font-bold">Trạng thái thanh toán</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Chưa có phương thức thanh toán được liên kết.</p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-muted/60 p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary-soft text-primary">
              <CreditCard className="size-4" aria-hidden="true" />
            </span>
            <div>
              <dt className="text-xs text-muted-foreground">Gói hiện tại</dt>
              <dd className="mt-0.5 text-sm font-semibold">Không có gói trả phí đang hoạt động.</dd>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-muted/60 p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary-soft text-primary">
              <Receipt className="size-4" aria-hidden="true" />
            </span>
            <div>
              <dt className="text-xs text-muted-foreground">Hoá đơn</dt>
              <dd className="mt-0.5 text-sm font-semibold">Chưa có hoá đơn để hiển thị.</dd>
            </div>
          </div>
        </dl>
      </section>
    </WorkspacePage>
  );
}
