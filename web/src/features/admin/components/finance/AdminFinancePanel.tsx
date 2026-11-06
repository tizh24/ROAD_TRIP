"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function AdminFinancePanel() {
  return (
    <WorkspacePage
      eyebrow="Admin Console"
      title="Tài chính"
      description="Doanh thu, hoá đơn và đối soát chỉ hiển thị khi nguồn dữ liệu tài chính được kết nối và quyền truy cập hợp lệ."
      status="Quyền hạn chế"
    >
      <ModulePlaceholder
        shellName="Quản trị"
        service="monetization-service"
        title="Chưa có nguồn dữ liệu tài chính"
        summary="Không hiển thị doanh thu bằng dữ liệu mẫu. Hiện các đơn lẻ được xử lý trực tiếp tại /payment; bảng tổng hợp sẽ mở khi kế toán tự động hoàn thiện."
        plannedItems={["Đối soát đơn đặt in sách hành trình", "Trạng thái cổng thanh toán VietQR", "Xuất báo cáo đối soát theo kỳ"]}
      />
    </WorkspacePage>
  );
}
