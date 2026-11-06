"use client";

import { useActionState } from "react";
import { signUp } from "@/features/auth/actions";
import { initialAuthFormState } from "@/features/auth/form-state";
import AuthFeedback from "../shared/AuthFeedback";
import AuthField from "../shared/AuthField";
import AuthSubmitButton from "../shared/AuthSubmitButton";

export default function SignUpForm({ nextPath }: { nextPath?: string }) {
  const [state, action] = useActionState(signUp, initialAuthFormState);
  return (
    <form action={action} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}
      <AuthField id="fullName" name="fullName" label="Tên hiển thị" autoComplete="name" minLength={2} maxLength={80} required placeholder="Tên bạn muốn hiển thị" />
      <AuthField id="email" name="email" label="Email" type="email" autoComplete="email" spellCheck={false} required placeholder="tenban@example.com" />
      <AuthField id="password" name="password" label="Mật khẩu" type="password" autoComplete="new-password" minLength={8} required placeholder="Ít nhất 8 ký tự" />
      <AuthField id="passwordConfirmation" name="passwordConfirmation" label="Xác nhận mật khẩu" type="password" autoComplete="new-password" minLength={8} required placeholder="Nhập lại mật khẩu" />
      <AuthSubmitButton label="Tạo tài khoản" />
      <AuthFeedback state={state} />
    </form>
  );
}
