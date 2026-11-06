"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function AdminAffiliatesPanel() {
  return (
    <WorkspacePage eyebrow="Admin Console" title="Liên kết tiếp thị" description="Commission chỉ hiển thị khi affiliate integration được kích hoạt.">
      <ModulePlaceholder
        shellName="Quản trị"
        service="monetization-service"
        title="Chưa có lượt chuyển đổi nào"
        summary="Tiền hoa hồng từ việc người dùng đặt vé/phòng qua ứng dụng sẽ được ghi nhận tại đây khi chương trình liên kết hoạt động."
        plannedItems={["Danh mục chiến dịch affiliate trên trang lộ trình", "Cấu hình mã theo dõi đối tác", "Trạng thái đồng bộ webhook"]}
      />
    </WorkspacePage>
  );
}
