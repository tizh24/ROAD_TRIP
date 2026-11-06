import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { requireAuthenticatedUser } from "@/lib/auth/authorization";
import { gatewayProfile } from "@/lib/api/gateway-server";
import ProfileSettingsForm from "@/features/auth/components/ProfileSettingsForm";

export const metadata = { title: "Cài đặt hồ sơ" };

export default async function ProfileSettingsPage() {
  const user = await requireAuthenticatedUser("/profile/settings");
  const profile = await gatewayProfile();

  return (
    <WorkspacePage
      eyebrow="Account Configuration"
      title="Cài đặt hồ sơ"
      description="Quản lý thông tin cơ bản và bảo mật tài khoản của bạn."
      actions={
        <Link href="/profile" className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Hồ sơ
        </Link>
      }
    >
      <ProfileSettingsForm fullName={profile.data?.fullName ?? ""} email={profile.data?.email ?? user.email ?? ""} />
    </WorkspacePage>
  );
}
