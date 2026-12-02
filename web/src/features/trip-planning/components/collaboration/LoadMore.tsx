import { Button } from "@/components/ui/button";

/** "Showing x / y" footer with a button that reveals the next page. Renders nothing when everything is shown. */
export default function LoadMore({ shown, total, noun, onMore }: { shown: number; total: number; noun: string; onMore: () => void }) {
  if (total <= shown) return null;
  return (
    <div className="mt-3 flex flex-col items-center gap-2">
      <p className="text-sm tabular-nums text-muted-foreground" role="status">
        Đang hiển thị {shown} / {total} {noun}
      </p>
      <Button type="button" variant="outline" className="min-h-11" onClick={onMore}>
        Xem thêm
      </Button>
    </div>
  );
}
