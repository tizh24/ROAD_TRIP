"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, type LoginState } from "@/features/auth/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthField from "../shared/AuthField";
import AuthSubmitButton from "../shared/AuthSubmitButton";

const initialState: LoginState = { error: null };

/** Email and password form. Shows the action error, or the redirect error passed from the page, above the fields. */
export default function LoginForm({ nextPath, redirectError }: { nextPath?: string; redirectError?: string | null }) {
  const [state, action] = useActionState(login, initialState);
  const activeError = state.error ?? redirectError ?? null;

  return (
    <form action={action} className="space-y-4">
      {activeError && (
        <div role="alert" aria-live="polite" className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm font-medium text-destructive">
          {activeError}
        </div>
      )}
      {nextPath && <input type="hidden" name="next" value={nextPath} />}
      <AuthField id="email" name="email" type="email" label="Email" autoComplete="email" spellCheck={false} required placeholder="tenban@example.com" />
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Mật khẩu</Label>
          <Link href="/forgot-password" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Quên mật khẩu?
          </Link>
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" minLength={8} required placeholder="Nhập mật khẩu" className="field" />
      </div>
      <AuthSubmitButton label="Đăng nhập bằng email" pendingLabel="Đang xác thực…" />
    </form>
  );
}
