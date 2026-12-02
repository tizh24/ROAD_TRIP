import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { CollectionsScreen } from "@/features/preview/components/TravelerScreens";

export const metadata = { title: "Bộ sưu tập" };

export default function ProfileCollectionsPage() {
  return (
    <WorkspacePage
      eyebrow="Tài khoản"
      title="Bộ sưu tập"
      description="Địa điểm, cung đường và bài viết bạn đã lưu, gom theo từng chủ đề."
      actions={
        <Link href="/profile" className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Hồ sơ
        </Link>
      }
    >
      <CollectionsScreen />
    </WorkspacePage>
  );
}
