import StatusPage, { StatusButton } from "@/components/ui/StatusPage";

export const metadata = { title: "Yêu cầu đăng nhập" };

export default function Unauthorized() {
  return (
    <StatusPage
      tone="signin"
      code="401"
      kicker="Cần đăng nhập"
      title="Hãy đăng nhập để đi tiếp"
      description="Bạn cần đăng nhập tài khoản Tripz để thực hiện thao tác hoặc truy cập vào nội dung bảo mật này."
    >
      <StatusButton href="/login">Đăng nhập</StatusButton>
      <StatusButton href="/" variant="outline">Về trang chủ</StatusButton>
    </StatusPage>
  );
}
