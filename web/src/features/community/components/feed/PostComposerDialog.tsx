"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type NewPostInput = { title: string; content: string; locationName?: string; tripId?: string; mediaUrls: string[] };

/** "Share an experience" dialog. Owns its form state and hands a validated input to onSubmit. */
export default function PostComposerDialog({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (input: NewPostInput) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [tripId, setTripId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        locationName: location.trim() || undefined,
        tripId: tripId.trim() || undefined,
        mediaUrls: mediaUrl.trim() ? [mediaUrl.trim()] : [],
      });
      setTitle("");
      setContent("");
      setLocation("");
      setMediaUrl("");
      setTripId("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Chia sẻ trải nghiệm hành trình</DialogTitle>
          <DialogDescription className="sr-only">Biểu mẫu trong hộp thoại</DialogDescription>
        </DialogHeader>

        <form onSubmit={(event) => void submit(event)} className="mt-2 space-y-4">
          <div>
            <label htmlFor="cf-title" className="block text-xs font-semibold">Tiêu đề bài viết *</label>
            <Input id="cf-title" type="text" required placeholder="Ví dụ: 3 ngày 2 đêm săn mây Tà Xùa tuyệt đẹp..." value={title} onChange={(e) => setTitle(e.target.value)} className="field mt-1.5" />
          </div>
          <div>
            <label htmlFor="cf-content" className="block text-xs font-semibold">Nội dung chia sẻ *</label>
            <Textarea id="cf-content" required rows={4} placeholder="Chia sẻ kinh nghiệm, lưu ý đường xá, quán ăn ngon..." value={content} onChange={(e) => setContent(e.target.value)} className="field mt-1.5" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-location" className="block text-xs font-semibold">Địa điểm check-in</label>
              <Input id="cf-location" type="text" placeholder="Ví dụ: Tà Xùa, Sơn La" value={location} onChange={(e) => setLocation(e.target.value)} className="field mt-1.5" />
            </div>
            <div>
              <label htmlFor="cf-media" className="block text-xs font-semibold">URL ảnh đính kèm</label>
              <Input id="cf-media" type="url" placeholder="https://..." value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="field mt-1.5" />
            </div>
          </div>
          <div>
            <label htmlFor="cf-trip" className="block text-xs font-semibold">ID chuyến đi đính kèm (nếu có)</label>
            <Input id="cf-trip" type="text" placeholder="UUID chuyến đi của bạn để mọi người có thể xem lộ trình" value={tripId} onChange={(e) => setTripId(e.target.value)} className="field mt-1.5" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Hủy bỏ</Button>
            <Button type="submit" disabled={submitting || !title.trim() || !content.trim()}>
              {submitting ? "Đang đăng..." : "Đăng bài viết"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
