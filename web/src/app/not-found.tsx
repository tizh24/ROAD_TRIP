import StatusPage, { StatusButton } from "@/components/ui/StatusPage";

export const metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <StatusPage
      tone="lost"
      code="404"
      kicker="Không tìm thấy"
      title="Cung đường này không có trên bản đồ"
      description="Địa chỉ bạn yêu cầu không tồn tại, đã bị xóa hoặc được đặt ở chế độ riêng tư bởi người tạo."
    >
      <StatusButton href="/explore">Khám phá chuyến đi</StatusButton>
      <StatusButton href="/" variant="outline">Về trang chủ</StatusButton>
    </StatusPage>
  );
}
