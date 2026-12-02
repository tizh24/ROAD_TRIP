import StatusPage, { StatusButton } from "@/components/ui/StatusPage";

/** notFound() raised inside the signed-in area: the shell stays, the content area explains. */
export default function MainNotFound() {
  return (
    <StatusPage
      embedded
      tone="lost"
      code="404"
      kicker="Không tìm thấy"
      title="Cung đường này không có trên bản đồ"
      description="Nội dung bạn tìm không tồn tại, đã bị xóa hoặc được đặt ở chế độ riêng tư bởi người tạo."
    >
      <StatusButton href="/dashboard">Về bảng điều khiển</StatusButton>
      <StatusButton href="/explore" variant="outline">Khám phá chuyến đi</StatusButton>
    </StatusPage>
  );
}
