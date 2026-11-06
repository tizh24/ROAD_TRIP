"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/features/auth/actions";
import { initialAuthFormState } from "@/features/auth/form-state";
import AuthFeedback from "../shared/AuthFeedback";
import AuthField from "../shared/AuthField";
import AuthSubmitButton from "../shared/AuthSubmitButton";

export default function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, initialAuthFormState);
  return (
    <form action={action} className="space-y-4">
      <AuthField id="email" name="email" label="Email" type="email" autoComplete="email" spellCheck={false} required placeholder="tenban@example.com" />
      <AuthSubmitButton label="Gửi hướng dẫn" />
      <AuthFeedback state={state} />
    </form>
  );
}
