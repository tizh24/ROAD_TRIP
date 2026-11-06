"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function PartnerBillingPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Đối soát & thanh toán" description="Phương thức thanh toán và hoá đơn chỉ hiện khi integration sẵn sàng.">
      <ModulePlaceholder
        shellName="Cổng đối tác"
        service="monetization-service"
        title="Chưa có dữ liệu thanh toán"
        summary="Hệ thống chưa thu phí đối tác nên chưa phát sinh sao kê. Số dư, phương thức nạp tiền và hoá đơn sẽ xuất hiện khi kết nối thanh toán."
        plannedItems={["Lịch sử phí dịch vụ nền tảng", "Cấu hình tài khoản ngân hàng nhận thanh toán", "Tải chứng từ đối soát điện tử"]}
      />
    </WorkspacePage>
  );
}
