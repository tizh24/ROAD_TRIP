"use client";

import { useActionState } from "react";
import { updatePassword } from "@/features/auth/actions";
import { initialAuthFormState } from "@/features/auth/form-state";
import AuthFeedback from "../shared/AuthFeedback";
import AuthField from "../shared/AuthField";
import AuthSubmitButton from "../shared/AuthSubmitButton";

export default function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, initialAuthFormState);
  return (
    <form action={action} className="space-y-4">
      <AuthField id="password" name="password" label="Mật khẩu mới" type="password" autoComplete="new-password" minLength={8} required placeholder="Ít nhất 8 ký tự" />
      <AuthField id="passwordConfirmation" name="passwordConfirmation" label="Xác nhận mật khẩu mới" type="password" autoComplete="new-password" minLength={8} required placeholder="Nhập lại mật khẩu" />
      <AuthSubmitButton label="Cập nhật mật khẩu" />
      <AuthFeedback state={state} />
    </form>
  );
}
