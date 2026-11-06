"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function CampaignsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Chiến dịch quảng bá" description="Quản lý hiển thị ưu tiên khi campaign service được kết nối.">
      <ModulePlaceholder
        shellName="Cổng đối tác"
        service="monetization-service"
        title="Chưa có chiến dịch nào"
        summary="Tạo chiến dịch sẽ khả dụng khi module quảng cáo được kết nối. Danh sách và trạng thái chiến dịch sẽ hiển thị tại đây."
        plannedItems={["Cấu hình ưu đãi cho đoàn phượt ghé trạm", "Đặt lịch hiển thị nổi bật theo cung đường", "Báo cáo số lượt lưu mã ưu đãi"]}
      />
    </WorkspacePage>
  );
}
