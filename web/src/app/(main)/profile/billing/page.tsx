import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { TravelerBillingScreen } from "@/features/preview/components/TravelerScreens";

export const metadata = { title: "Thanh toán và hoá đơn" };

export default function ProfileBillingPage() {
  return (
    <WorkspacePage
      eyebrow="Tài khoản"
      title="Thanh toán & hoá đơn"
      description="Gói đang dùng, phương thức thanh toán và hoá đơn của bạn."
      actions={
        <Link href="/profile" className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Hồ sơ
        </Link>
      }
    >
      <TravelerBillingScreen />
    </WorkspacePage>
  );
}
