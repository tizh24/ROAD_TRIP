"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, type LoginState } from "@/features/auth/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthField from "../shared/AuthField";
import AuthSubmitButton from "../shared/AuthSubmitButton";
import FormNotice from "../shared/FormNotice";

const initialState: LoginState = { error: null };

/** Email and password form. The action error, or the redirect error passed from the page, appears as a toast. */
export default function LoginForm({ nextPath, redirectError }: { nextPath?: string; redirectError?: string | null }) {
  const [state, action] = useActionState(login, initialState);
  const activeError = state.error ?? redirectError ?? null;

  return (
    <form action={action} className="space-y-4">
      <FormNotice error={activeError} id="login-notice" />
      {nextPath && <input type="hidden" name="next" value={nextPath} />}
      <AuthField id="email" name="email" type="email" label="Email" defaultValue={state.email} key={state.email} autoComplete="email" spellCheck={false} required placeholder="tenban@example.com" />
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="font-mono text-[0.6875rem] font-normal uppercase tracking-widest text-brand-muted">Mật khẩu</Label>
          <Link href="/forgot-password" className="text-xs font-medium text-brand-muted underline underline-offset-4 hover:text-brand-orange">
            Quên mật khẩu?
          </Link>
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" minLength={8} required placeholder="Nhập mật khẩu" className="field h-12 rounded-full border-brand-border bg-card/70 px-5" />
      </div>
      <AuthSubmitButton label="Đăng nhập bằng email" pendingLabel="Đang xác thực…" />
    </form>
  );
}
