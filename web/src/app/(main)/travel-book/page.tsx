import { WorkspacePage } from "@/components/shell/WorkspacePage";
import { TravelBooksScreen } from "@/features/preview/components/TravelerScreens";

export const metadata = { title: "Sổ tay du lịch" };

export default function TravelBooksPage() {
  return (
    <WorkspacePage eyebrow="Hành trình" title="Sổ tay du lịch" description="Những cuốn sổ tay in từ chuyến đi của bạn: bản nháp, đang in và đã giao.">
      <TravelBooksScreen />
    </WorkspacePage>
  );
}
