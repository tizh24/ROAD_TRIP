import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Visibility = "PRIVATE" | "UNLISTED" | "PUBLISHED";

const description: Record<Visibility, string> = {
  PUBLISHED: "Chuyến đi đang hiển thị công khai trên Khám phá cộng đồng. Bất kỳ ai cũng có thể xem và nhân bản.",
  UNLISTED: "Chuyến đi không xuất hiện công khai nhưng bất kỳ ai có đường liên kết đều xem được.",
  PRIVATE: "Chuyến đi hoàn toàn riêng tư. Chỉ bạn và thành viên được mời mới có quyền truy cập.",
};

/** Owner-only sharing controls: visibility select and copy-link button. */
export default function VisibilityPanel({
  visibility,
  saving,
  error,
  copied,
  onChange,
  onCopy,
}: {
  visibility: Visibility | null | undefined;
  saving: boolean;
  error?: string;
  copied: boolean;
  onChange: (next: Visibility) => void;
  onCopy: () => void;
}) {
  const current = visibility ?? "PRIVATE";
  return (
    <section className="glass p-5" aria-labelledby="visibility-controls-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="visibility-controls-title" className="flex items-center gap-2 text-sm font-bold">
            <Share2 className="size-4 text-primary" aria-hidden="true" /> Chế độ chia sẻ
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">{description[current]}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Chọn chế độ hiển thị"
            disabled={saving}
            value={current}
            onChange={(event) => onChange(event.target.value as Visibility)}
            className="field w-auto min-w-44"
          >
            <option value="PRIVATE">Riêng tư</option>
            <option value="UNLISTED">Có liên kết</option>
            <option value="PUBLISHED">Công khai cộng đồng</option>
          </select>
          {(current === "UNLISTED" || current === "PUBLISHED") && (
            <Button type="button" variant="outline" onClick={onCopy}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Đã sao chép!" : "Sao chép liên kết"}
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
