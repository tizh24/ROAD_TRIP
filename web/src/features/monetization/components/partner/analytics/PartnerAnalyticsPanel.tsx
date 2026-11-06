"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function PartnerAnalyticsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Phân tích" description="Chỉ số hiệu quả sẽ xuất hiện khi có nguồn dữ liệu được kết nối.">
      <ModulePlaceholder
        shellName="Cổng đối tác"
        service="core-trip & geo analytics"
        title="Đang chờ nguồn dữ liệu"
        summary="Không vẽ biểu đồ số liệu ảo khi chưa có endpoint tổng hợp. Màn hình chỉ hiển thị cấu trúc dữ liệu dự kiến."
        plannedItems={["Lượt phượt thủ ghim địa điểm vào lịch trình", "Tỷ lệ từ lập kế hoạch sang check-in thực tế", "Xu hướng mùa cao điểm theo vùng"]}
      />
    </WorkspacePage>
  );
}
