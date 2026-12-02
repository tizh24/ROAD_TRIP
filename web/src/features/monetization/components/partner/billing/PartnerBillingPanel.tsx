"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { PartnerBillingScreen } from "@/features/preview/components/PartnerScreens";

export default function PartnerBillingPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Đối soát & thanh toán" description="Phương thức thanh toán và hoá đơn chỉ hiện khi integration sẵn sàng.">
      <PartnerBillingScreen />
    </WorkspacePage>
  );
}
