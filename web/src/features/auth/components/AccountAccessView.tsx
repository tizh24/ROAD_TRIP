import Link from "next/link";
import AuthStage from "@/features/auth/components/AuthStage";
import ForgotPasswordForm from "./forms/ForgotPasswordForm";
import ResetPasswordForm from "./forms/ResetPasswordForm";
import SignUpForm from "./forms/SignUpForm";

type AccessMode = "signup" | "forgot-password" | "reset-password";

const content = {
  signup: {
    title: "Bắt đầu hành trình của bạn",
    description: "Tạo tài khoản để lưu cung đường, tiếp tục kế hoạch và cùng đi với bạn đồng hành.",
  },
  "forgot-password": {
    title: "Lấy lại quyền truy cập",
    description: "Nhập email đã dùng với Tripz. Chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu nếu tài khoản tồn tại.",
  },
  "reset-password": {
    title: "Đặt mật khẩu mới",
    description: "Chọn mật khẩu mới có ít nhất 8 ký tự để tiếp tục bảo vệ hành trình của bạn.",
  },
} as const;

const footerLink = "font-semibold text-brand-charcoal underline underline-offset-4 hover:text-brand-orange";

/** /signup, /forgot-password and /reset-password: a glass card around the matching form. */
export default function AccountAccessView({ mode, nextPath }: { mode: AccessMode; nextPath?: string }) {
  const { title, description } = content[mode];
  const form = mode === "signup" ? <SignUpForm nextPath={nextPath} /> : mode === "forgot-password" ? <ForgotPasswordForm /> : <ResetPasswordForm />;

  return (
    <AuthStage backHref={mode === "reset-password" ? "/login" : "/"} backLabel={mode === "reset-password" ? "Về đăng nhập" : "Về trang chủ"}>
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="space-y-3">
          <h1 className="font-serif text-4xl font-normal text-brand-charcoal sm:text-5xl">{title}</h1>
          <p className="text-sm leading-relaxed text-brand-muted">{description}</p>
        </div>
        {form}
        {mode === "signup" && (
          <p className="text-center text-sm text-muted-foreground">
            Đã có tài khoản?{" "}
            <Link href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"} className={footerLink}>Đăng nhập</Link>
          </p>
        )}
        {mode === "forgot-password" && (
          <p className="text-center text-sm text-muted-foreground">
            <Link href="/login" className={footerLink}>Quay lại đăng nhập</Link>
          </p>
        )}
        {mode === "reset-password" && (
          <p className="text-center text-sm text-muted-foreground">
            Không còn hiệu lực?{" "}
            <Link href="/forgot-password" className={footerLink}>Yêu cầu liên kết mới</Link>
          </p>
        )}
      </div>
    </AuthStage>
  );
}
