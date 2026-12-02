"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { PartnerAnalyticsScreen } from "@/features/preview/components/PartnerScreens";

export default function PartnerAnalyticsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Phân tích" description="Chỉ số hiệu quả sẽ xuất hiện khi có nguồn dữ liệu được kết nối.">
      <PartnerAnalyticsScreen />
    </WorkspacePage>
  );
}
