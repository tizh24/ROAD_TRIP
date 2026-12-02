import StatusPage, { StatusButton } from "@/components/ui/StatusPage";

export const metadata = { title: "Không có quyền truy cập" };

export default function Forbidden() {
  return (
    <StatusPage
      tone="locked"
      code="403"
      kicker="Không có quyền"
      title="Khu vực này cần quyền riêng"
      description="Tài khoản của bạn không có đủ đặc quyền hoặc vai trò quản trị để truy cập trang hoặc thao tác này."
    >
      <StatusButton href="/dashboard">Về bảng điều khiển</StatusButton>
      <StatusButton href="/" variant="outline">Về trang chủ</StatusButton>
    </StatusPage>
  );
}
