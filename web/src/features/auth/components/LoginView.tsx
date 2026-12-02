import Link from "next/link";
import AuthStage from "@/features/auth/components/AuthStage";
import LoginForm from "./forms/LoginForm";
import OAuthButtons from "./shared/OAuthButtons";

const errorMessages = {
  callback: "Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.",
  session_expired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
  auth_unavailable: "Không thể xác minh tài khoản lúc này. Vui lòng kiểm tra cấu hình máy chủ rồi thử lại.",
} as const;

interface LoginViewProps {
  authError?: keyof typeof errorMessages;
  nextPath?: string;
}

/** /login: glass card with social sign-in, a divider and the email form. */
export default function LoginView({ authError, nextPath }: LoginViewProps) {
  return (
    <AuthStage>
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="space-y-3">
          <h1 className="font-serif text-4xl font-normal text-brand-charcoal sm:text-5xl">Chào mừng trở lại</h1>
          <p className="text-sm leading-relaxed text-brand-muted">Chọn cách đăng nhập để truy cập hành trình của bạn.</p>
        </div>

        <OAuthButtons />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-3 font-mono tracking-widest text-brand-muted">Hoặc dùng email</span>
          </div>
        </div>

        <LoginForm nextPath={nextPath} redirectError={authError ? errorMessages[authError] : null} />

        <p className="text-center text-sm text-muted-foreground">
          Chưa có tài khoản?{" "}
          <Link
            href={nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup"}
            className="font-semibold text-brand-charcoal underline underline-offset-4 hover:text-brand-orange"
          >
            Tạo tài khoản
          </Link>
        </p>
      </div>
    </AuthStage>
  );
}
