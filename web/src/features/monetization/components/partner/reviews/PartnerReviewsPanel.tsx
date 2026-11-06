"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function PartnerReviewsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Đánh giá" description="Phản hồi từ khách sẽ xuất hiện khi review được kích hoạt.">
      <ModulePlaceholder
        shellName="Cổng đối tác"
        service="social-community-service"
        title="Chưa có đánh giá nào"
        summary="Khi có người dùng check-in và để lại đánh giá trên lộ trình, chúng sẽ xuất hiện ở đây."
        plannedItems={["Nhận xét thực tế từ các đoàn đã check-in", "Bộ lọc theo số sao và phản hồi trực tiếp", "Huy hiệu điểm dừng uy tín"]}
      />
    </WorkspacePage>
  );
}
