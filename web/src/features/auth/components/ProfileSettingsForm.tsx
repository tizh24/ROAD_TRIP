"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { updateProfileName } from "@/features/auth/actions";
import { initialAuthFormState } from "@/features/auth/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <LoaderCircle className="animate-spin" aria-hidden="true" />
          Đang lưu…
        </>
      ) : (
        "Lưu tên hiển thị"
      )}
    </Button>
  );
}

export default function ProfileSettingsForm({ fullName, email }: { fullName: string; email: string }) {
  const [state, action] = useActionState(updateProfileName, initialAuthFormState);
  return (
    <div className="grid max-w-3xl gap-5">
      <section aria-labelledby="profile-info" className="glass p-5">
        <h2 id="profile-info" className="text-sm font-bold">Thông tin hồ sơ</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">Tên hiển thị được dùng trên các hành trình và lời mời của bạn.</p>
        <form action={action} className="mt-5 max-w-lg space-y-5">
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold">Tên hiển thị</label>
            <Input id="fullName" name="fullName" defaultValue={fullName} minLength={2} maxLength={80} required autoComplete="name" className="field mt-1.5" />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold">Email</label>
            <Input id="email" value={email} readOnly aria-readonly="true" className="field mt-1.5 cursor-not-allowed text-muted-foreground" />
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Email được quản lý bởi nhà cung cấp đăng nhập và chưa thể thay đổi tại đây.</p>
          </div>
          <SaveButton />
          {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
          {state.message && (
            <p role="status" className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              {state.message}
            </p>
          )}
        </form>
      </section>

      <section aria-labelledby="profile-password" className="glass p-5">
        <h2 id="profile-password" className="text-sm font-bold">Mật khẩu</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">Đặt lại mật khẩu qua email để giữ tài khoản an toàn.</p>
        <Link href="/forgot-password" className="focus-ring mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">Đặt lại mật khẩu</Link>
      </section>
    </div>
  );
}
