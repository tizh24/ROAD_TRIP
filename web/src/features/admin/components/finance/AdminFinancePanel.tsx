"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { FinanceScreen } from "@/features/preview/components/AdminScreens";

export default function AdminFinancePanel() {
  return (
    <WorkspacePage
      eyebrow="Admin Console"
      title="Tài chính"
      description="Doanh thu, hoá đơn và đối soát chỉ hiển thị khi nguồn dữ liệu tài chính được kết nối và quyền truy cập hợp lệ."
      status="Quyền hạn chế"
    >
      <FinanceScreen />
    </WorkspacePage>
  );
}
