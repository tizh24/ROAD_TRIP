import Link from "next/link";
import type { ReactNode } from "react";
import { Bookmark, Compass, Flag, Heart, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CommunityPost } from "../../api/community";

/** One feed post: author row, attached trip link, text, media, actions and an optional comment thread slot. */
export default function PostCard({
  post,
  commentsOpen,
  onLike,
  onSave,
  onToggleComments,
  onReport,
  children,
}: {
  post: CommunityPost;
  commentsOpen: boolean;
  onLike: () => void;
  onSave: () => void;
  onToggleComments: () => void;
  onReport: () => void;
  children?: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-brand-border bg-card/70 p-6 shadow-sm sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/profile/${post.authorId}`} className="flex min-w-0 items-center gap-3 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-orange">
          {post.authorAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- community avatars are user-supplied URLs with no fixed host allowlist.
            <img src={post.authorAvatar} alt={post.authorName} className="size-11 rounded-full object-cover" />
          ) : (
            <span className="flex size-11 items-center justify-center rounded-full bg-foreground font-serif text-lg text-background" aria-hidden="true">
              {post.authorName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-brand-charcoal">{post.authorName}</span>
            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-brand-muted">
              <span className="tabular-nums">{new Date(post.createdAt).toLocaleDateString("vi-VN")}</span>
              {post.locationName && (
                <span className="flex items-center gap-0.5">
                  · <MapPin className="size-3.5" aria-hidden="true" />
                  {post.locationName}
                </span>
              )}
            </span>
          </span>
        </Link>
        <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" title="Báo cáo vi phạm" aria-label="Báo cáo vi phạm" onClick={onReport}>
          <Flag aria-hidden="true" />
        </Button>
      </div>

      {post.tripId && (
        <Link
          href={`/trip/${post.tripId}`}
          className="mt-5 flex min-h-11 items-center justify-between gap-2 rounded-full border border-brand-border bg-brand-cream/60 px-4 text-xs font-semibold uppercase tracking-wider text-brand-charcoal outline-none transition-colors hover:border-brand-orange hover:text-brand-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
        >
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-4" aria-hidden="true" />
            Xem lộ trình: {post.tripTitle || "Chuyến đi gắn kèm"}
          </span>
        </Link>
      )}

      <h2 className="mt-5 font-serif text-2xl font-normal leading-snug text-brand-charcoal sm:text-3xl">{post.title}</h2>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-muted sm:text-base">{post.content}</p>

      {post.mediaUrls.length > 0 && (
        <div className={`mt-4 grid gap-1 overflow-hidden rounded-2xl ${post.mediaUrls.length === 1 ? "grid-cols-1" : post.mediaUrls.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
          {post.mediaUrls.map((url, index) => (
            // eslint-disable-next-line @next/next/no-img-element -- post media is user-supplied and can use approved storage hosts added at runtime.
            <img key={index} src={url} alt={`${post.title} ảnh ${index + 1}`} className="h-64 w-full object-cover" loading="lazy" />
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-4">
        <div className="flex flex-wrap items-center gap-1">
          <Button type="button" variant="ghost" className="min-h-11 rounded-full text-brand-charcoal hover:bg-brand-cream hover:text-brand-orange" aria-pressed={post.hasLiked} onClick={onLike}>
            <Heart className={post.hasLiked ? "fill-current" : ""} aria-hidden="true" />
            <span className="tabular-nums">{post.likeCount}</span> Thích
          </Button>
          <Button type="button" variant="ghost" className="min-h-11 rounded-full text-brand-charcoal hover:bg-brand-cream hover:text-brand-orange" aria-expanded={commentsOpen} onClick={onToggleComments}>
            <MessageCircle aria-hidden="true" />
            <span className="tabular-nums">{post.commentCount}</span> Bình luận
          </Button>
        </div>
        <Button type="button" variant="ghost" className="min-h-11 rounded-full text-brand-charcoal hover:bg-brand-cream hover:text-brand-orange" aria-pressed={post.hasSaved} onClick={onSave}>
          <Bookmark className={post.hasSaved ? "fill-current" : ""} aria-hidden="true" />
          {post.hasSaved ? "Đã lưu" : "Lưu"}
        </Button>
      </div>

      {children}
    </article>
  );
}
