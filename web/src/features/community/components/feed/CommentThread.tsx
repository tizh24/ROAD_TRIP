"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CommunityComment } from "../../api/community";

/** Comments under one post plus the "write a comment" form. */
export default function CommentThread({
  comments,
  loading,
  onSubmit,
}: {
  comments: readonly CommunityComment[];
  loading: boolean;
  onSubmit: (content: string) => Promise<void>;
}) {
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(input.trim());
      setInput("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-5 rounded-2xl border border-brand-border bg-brand-cream/50 p-4 sm:p-5">
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-brand-muted">Đang tải bình luận...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-brand-muted">Chưa có bình luận nào. Hãy là người đầu tiên để lại ý kiến!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3 text-sm">
              {comment.authorAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- comment avatars are user-supplied URLs with no fixed host allowlist.
                <img src={comment.authorAvatar} alt={comment.authorName} className="size-8 rounded-full object-cover" />
              ) : (
                <span className="flex size-8 items-center justify-center rounded-full bg-card font-medium text-brand-charcoal" aria-hidden="true">
                  {comment.authorName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-brand-charcoal">{comment.authorName}</span>
                  <span className="text-xs tabular-nums text-brand-muted">{new Date(comment.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span>
                </p>
                <p className="mt-0.5 leading-relaxed text-brand-muted">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={(event) => void submit(event)} className="mt-5 flex gap-2">
        <Input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Viết bình luận chân thành..." aria-label="Viết bình luận" className="field h-10 flex-1 rounded-full border-brand-border bg-card" />
        <Button type="submit" disabled={submitting || !input.trim()} className="min-h-10 rounded-full bg-primary px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-primary/90">
          <Send aria-hidden="true" />
          Gửi
        </Button>
      </form>
    </div>
  );
}
