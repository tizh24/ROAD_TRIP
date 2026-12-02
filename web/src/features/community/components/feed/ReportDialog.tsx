"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import OptionSelect from "@/components/ui/OptionSelect";

/** Report dialog for a post or comment. Owns reason, details and the thank-you state. */
const reasonOptions = [
  { value: "SPAM", label: "Tin rác / Quảng cáo trái phép" },
  { value: "INAPPROPRIATE", label: "Nội dung phản cảm / Đồi trụy" },
  { value: "HARASSMENT", label: "Quấy rối / Xúc phạm người khác" },
  { value: "OTHER", label: "Lý do khác" },
] as const;

export default function ReportDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { reason: string; details?: string }) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("SPAM");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const ok = await onSubmit({ reason, details: details.trim() || undefined });
      if (ok) {
        setDone(true);
        window.setTimeout(() => {
          setDone(false);
          setDetails("");
          onClose();
        }, 1500);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Báo cáo nội dung vi phạm</DialogTitle>
          <DialogDescription className="sr-only">Biểu mẫu trong hộp thoại</DialogDescription>
        </DialogHeader>

        {done ? (
          <div role="status" className="py-8 text-center">
            <p className="font-medium text-success">Cảm ơn bạn đã phản hồi!</p>
            <p className="mt-1 text-sm text-muted-foreground">Đội ngũ kiểm duyệt Tripz sẽ xem xét báo cáo này sớm nhất.</p>
          </div>
        ) : (
          <form onSubmit={(event) => void submit(event)} className="mt-2 space-y-4">
            <div>
              <label htmlFor="cf-reason" className="block text-xs font-semibold">Lý do báo cáo</label>
              <OptionSelect id="cf-reason" value={reason} onChange={setReason} options={reasonOptions} className="mt-1.5" />
            </div>
            <div>
              <label htmlFor="cf-details" className="block text-xs font-semibold">Chi tiết thêm (tuỳ chọn)</label>
              <Textarea id="cf-details" rows={3} placeholder="Mô tả cụ thể hành vi vi phạm..." value={details} onChange={(e) => setDetails(e.target.value)} className="field mt-1.5 min-h-24" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>Đóng</Button>
              <Button type="submit" variant="destructive" disabled={submitting}>
                {submitting ? "Đang gửi..." : "Gửi báo cáo"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
