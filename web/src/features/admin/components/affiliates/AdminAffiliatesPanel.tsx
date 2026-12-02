"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { AffiliatesScreen } from "@/features/preview/components/AdminScreens";

export default function AdminAffiliatesPanel() {
  return (
    <WorkspacePage eyebrow="Admin Console" title="Liên kết tiếp thị" description="Commission chỉ hiển thị khi affiliate integration được kích hoạt.">
      <AffiliatesScreen />
    </WorkspacePage>
  );
}
