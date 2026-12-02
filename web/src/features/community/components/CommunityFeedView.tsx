"use client";
import { notify } from "@/lib/notify";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useEmbedded } from "@/components/shell/BrowseFrame";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { Skeleton } from "@/components/ui/skeleton";
import {
  createCommunityPost,
  createPostComment,
  fetchCommunityPosts,
  fetchPostComments,
  submitReport,
  togglePostLike,
  togglePostSave,
  type CommunityComment,
  type CommunityPost,
} from "../api/community";
import CommentThread from "./feed/CommentThread";
import PostCard from "./feed/PostCard";
import PostComposerDialog, { type NewPostInput } from "./feed/PostComposerDialog";
import ReportDialog from "./feed/ReportDialog";

type Tab = "ALL" | "WITH_TRIP";

/** Only an auth rejection from the gateway means "sign in"; any other failure is a plain failure. */
function failureMessage(error: unknown, action: string) {
  if (error instanceof GatewayApiError && (error.code === "AUTH_REQUIRED" || error.code === "AUTH_INVALID")) {
    return `Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại để ${action}.`;
  }
  return `Chưa thể ${action} lúc này. Hãy thử lại sau ít phút.`;
}

/** /feed: header, filter pills and the post list. Each card, dialog and thread is its own component. */
export default function CommunityFeedView({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const embedded = useEmbedded();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [activeTab, setActiveTab] = useState<Tab>("ALL");
  const [composerOpen, setComposerOpen] = useState(false);
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [reporting, setReporting] = useState<{ id: string; type: "POST" | "COMMENT" } | null>(null);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      setPosts([...(await fetchCommunityPosts(20, 0, signedIn))]);
    } catch (err) {
      setError(failureMessage(err, "tải bảng tin"));
    } finally {
      setLoading(false);
    }
  }, [signedIn]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadPosts(), 0);
    return () => window.clearTimeout(timer);
  }, [loadPosts]);

  const patchPost = (postId: string, patch: (post: CommunityPost) => CommunityPost) =>
    setPosts((prev) => prev.map((post) => (post.id === postId ? patch(post) : post)));

  /** Visitors can read everything; any action sends them to sign in and brings them back here. */
  const requireSignIn = (action: string) => {
    if (signedIn) return true;
    notify.info(`Hãy đăng nhập để ${action}.`, { id: "login-required", action: { label: "Đăng nhập", onClick: () => router.push("/login?next=/feed") } });
    return false;
  };

  const handleLike = async (postId: string) => {
    if (!requireSignIn("thích bài viết")) return;
    try {
      const res = await togglePostLike(postId);
      patchPost(postId, (p) => ({ ...p, hasLiked: res.liked, likeCount: res.liked ? p.likeCount + 1 : Math.max(p.likeCount - 1, 0) }));
    } catch (err) {
      notify.error(failureMessage(err, "thích bài viết"));
    }
  };

  const handleSave = async (postId: string) => {
    if (!requireSignIn("lưu bài viết")) return;
    try {
      const res = await togglePostSave(postId);
      patchPost(postId, (p) => ({ ...p, hasSaved: res.saved, saveCount: res.saved ? p.saveCount + 1 : Math.max(p.saveCount - 1, 0) }));
      notify.success(res.saved ? "Đã lưu bài viết." : "Đã bỏ lưu bài viết.", { id: "post-save" });
    } catch (err) {
      notify.error(failureMessage(err, "lưu bài viết"));
    }
  };

  const handleToggleComments = async (postId: string) => {
    if (openCommentsId === postId) {
      setOpenCommentsId(null);
      return;
    }
    setOpenCommentsId(postId);
    setLoadingComments(true);
    try {
      setComments([...(await fetchPostComments(postId, signedIn))]);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (content: string) => {
    if (!openCommentsId || !requireSignIn("bình luận")) return;
    const postId = openCommentsId;
    try {
      const created = await createPostComment(postId, content);
      setComments((prev) => [...prev, created]);
      patchPost(postId, (p) => ({ ...p, commentCount: p.commentCount + 1 }));
      notify.success("Đã gửi bình luận.", { id: "post-comment" });
    } catch (err) {
      notify.error(failureMessage(err, "gửi bình luận"));
      throw new Error("comment failed");
    }
  };

  const handleCreatePost = async (input: NewPostInput) => {
    if (!requireSignIn("đăng bài")) return;
    try {
      const created = await createCommunityPost(input);
      setPosts((prev) => [created, ...prev]);
      setComposerOpen(false);
      notify.success("Bài viết của bạn đã được đăng.");
    } catch (err) {
      notify.error(failureMessage(err, "đăng bài viết"));
      throw err;
    }
  };

  const handleReport = async ({ reason, details }: { reason: string; details?: string }) => {
    if (!reporting) return false;
    try {
      await submitReport({ targetType: reporting.type, targetId: reporting.id, reason, details });
      return true;
    } catch {
      notify.error("Không thể gửi báo cáo vi phạm.");
      return false;
    }
  };

  const visiblePosts = posts.filter((post) => (activeTab === "WITH_TRIP" ? Boolean(post.tripId) : true));
  const tabs: { id: Tab; label: string }[] = [
    { id: "ALL", label: `Tất cả bài viết (${posts.length})` },
    { id: "WITH_TRIP", label: "Kèm lộ trình chuyến đi" },
  ];

  const pill = (active: boolean) =>
    `min-h-11 rounded-full border px-5 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange ${
      active ? "border-foreground bg-foreground text-background" : "border-brand-border text-brand-charcoal hover:border-brand-charcoal"
    }`;
  const primaryBtn =
    "inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg";

  return (
    <div className={`mx-auto w-full max-w-4xl space-y-12 ${embedded ? "px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0" : "px-6 pb-24 pt-28 lg:px-8"}`}>
      <header className="space-y-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-4xl font-normal text-brand-charcoal sm:text-6xl">Khoảnh khắc<br className="hidden sm:block" /> &amp; kinh nghiệm.</h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-brand-muted">Khám phá cảm hứng du lịch, những cung đường thực tế và nhật ký của các phượt thủ.</p>
        </div>

        <div className="flex flex-col gap-4 border-y border-brand-border py-5 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Lọc bài viết" className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" aria-pressed={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} className={pill(activeTab === tab.id)}>
                {tab.label}
              </button>
            ))}
          </div>
          <button type="button" className={primaryBtn} onClick={() => requireSignIn("chia sẻ trải nghiệm") && setComposerOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Chia sẻ trải nghiệm
          </button>
        </div>
      </header>

      {!signedIn && (
        <aside className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-brand-muted">Bạn đang xem với tư cách khách. Đăng nhập để thích, lưu, bình luận và chia sẻ trải nghiệm của riêng bạn.</p>
          <Link href="/login?next=/feed" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-brand-charcoal px-6 text-xs font-semibold uppercase tracking-wider text-brand-charcoal transition-colors hover:bg-foreground hover:text-background">
            Đăng nhập
          </Link>
        </aside>
      )}

      {loading ? (
        <div className="grid gap-6" aria-busy="true" aria-label="Đang tải bảng tin cộng đồng">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-48 rounded-2xl bg-brand-cream" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="flex flex-col items-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/50 px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-normal text-brand-charcoal sm:text-3xl">Chưa tải được bảng tin</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-muted">{error}</p>
          <button type="button" onClick={loadPosts} className={`${primaryBtn} mt-8`}>Thử lại</button>
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/50 px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-normal text-brand-charcoal sm:text-3xl">Chưa có bài viết nào</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-muted">Hãy là người đầu tiên chia sẻ câu chuyện hành trình hoặc kỷ niệm của bạn!</p>
          <button type="button" onClick={() => requireSignIn("chia sẻ trải nghiệm") && setComposerOpen(true)} className={`${primaryBtn} mt-8`}>
            <Plus className="size-4" aria-hidden="true" /> Viết bài ngay
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              commentsOpen={openCommentsId === post.id}
              onLike={() => void handleLike(post.id)}
              onSave={() => void handleSave(post.id)}
              onToggleComments={() => void handleToggleComments(post.id)}
              onReport={() => requireSignIn("báo cáo bài viết") && setReporting({ id: post.id, type: "POST" })}
            >
              {openCommentsId === post.id && <CommentThread comments={comments} loading={loadingComments} onSubmit={handleAddComment} />}
            </PostCard>
          ))}
        </div>
      )}

      <PostComposerDialog open={composerOpen} onClose={() => setComposerOpen(false)} onSubmit={handleCreatePost} />
      <ReportDialog open={!!reporting} onClose={() => setReporting(null)} onSubmit={handleReport} />
    </div>
  );
}
