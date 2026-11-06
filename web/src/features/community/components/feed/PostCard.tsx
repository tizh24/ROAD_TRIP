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
    <article className="glass p-5">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/profile/${post.authorId}`} className="focus-ring flex min-w-0 items-center gap-3 rounded">
          {post.authorAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- community avatars are user-supplied URLs with no fixed host allowlist.
            <img src={post.authorAvatar} alt={post.authorName} className="size-10 rounded-xl object-cover" />
          ) : (
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
              {post.authorName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-medium">{post.authorName}</span>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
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
          className="focus-ring mt-4 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary-soft px-3.5 text-sm font-semibold text-primary-ink"
        >
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-4" aria-hidden="true" />
            Xem lộ trình: {post.tripTitle || "Chuyến đi gắn kèm"}
          </span>
        </Link>
      )}

      <h2 className="mt-3 text-lg font-bold tracking-tight">{post.title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{post.content}</p>

      {post.mediaUrls.length > 0 && (
        <div className={`mt-4 grid gap-1 overflow-hidden rounded-xl ${post.mediaUrls.length === 1 ? "grid-cols-1" : post.mediaUrls.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
          {post.mediaUrls.map((url, index) => (
            // eslint-disable-next-line @next/next/no-img-element -- post media is user-supplied and can use approved storage hosts added at runtime.
            <img key={index} src={url} alt={`${post.title} ảnh ${index + 1}`} className="h-64 w-full object-cover" loading="lazy" />
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <Button type="button" variant="ghost" className="min-h-11" aria-pressed={post.hasLiked} onClick={onLike}>
            <Heart className={post.hasLiked ? "fill-current" : ""} aria-hidden="true" />
            <span className="tabular-nums">{post.likeCount}</span> Thích
          </Button>
          <Button type="button" variant="ghost" className="min-h-11" aria-expanded={commentsOpen} onClick={onToggleComments}>
            <MessageCircle aria-hidden="true" />
            <span className="tabular-nums">{post.commentCount}</span> Bình luận
          </Button>
        </div>
        <Button type="button" variant="ghost" className="min-h-11" aria-pressed={post.hasSaved} onClick={onSave}>
          <Bookmark className={post.hasSaved ? "fill-current" : ""} aria-hidden="true" />
          {post.hasSaved ? "Đã lưu" : "Lưu"}
        </Button>
      </div>

      {children}
    </article>
  );
}
