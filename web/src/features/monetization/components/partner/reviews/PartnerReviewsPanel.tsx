"use client";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { ReviewsScreen } from "@/features/preview/components/PartnerScreens";

export default function PartnerReviewsPanel() {
  return (
    <WorkspacePage eyebrow="Partner Portal" title="Đánh giá" description="Phản hồi từ khách sẽ xuất hiện khi review được kích hoạt.">
      <ReviewsScreen />
    </WorkspacePage>
  );
}
