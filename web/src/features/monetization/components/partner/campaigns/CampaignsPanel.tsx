"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { CampaignsScreen } from "@/features/preview/components/PartnerScreens";

export default function CampaignsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Chiến dịch quảng bá" description="Quản lý hiển thị ưu tiên khi campaign service được kết nối.">
      <CampaignsScreen />
    </WorkspacePage>
  );
}
