"use client";
import Link from "next/link";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import ModulePlaceholder from "@/components/shell/ModulePlaceholder";

export default function ModerationPanel() {
  return (
    <WorkspacePage
      eyebrow="Admin Console"
      title="Hàng đợi kiểm duyệt"
      description="Mọi quyết định cần có nội dung, bằng chứng và audit trail. Hành động chỉ khả dụng khi moderation API được kết nối."
      status="Chưa có dữ liệu live"
    >
      <ModulePlaceholder
        shellName="Quản trị"
        service="social-community-service"
        title="Hàng đợi đang trống"
        summary="Báo cáo từ hộp thoại Report trên /feed sẽ được gom về đây khi worker kiểm duyệt hoàn tất. Không mô phỏng quyết định kiểm duyệt hoặc audit event."
        plannedItems={["Bài viết và bình luận bị gắn cờ trên /feed", "Ẩn bài viết / cảnh cáo tài khoản vi phạm", "Nhật ký xử lý của moderator"]}
      >
        <Link href="/admin/settings" className="focus-ring inline-flex min-h-10 items-center text-sm font-semibold text-primary hover:underline">
          Mở Cấu hình & phân quyền
        </Link>
      </ModulePlaceholder>
    </WorkspacePage>
  );
}
