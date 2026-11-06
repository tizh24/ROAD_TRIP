"use client";
import { toast } from "@/components/ui/sonner";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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

/** /feed: header, filter pills and the post list. Each card, dialog and thread is its own component. */
export default function CommunityFeedView() {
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
      setPosts([...(await fetchCommunityPosts())]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách bài viết.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadPosts(), 0);
    return () => window.clearTimeout(timer);
  }, [loadPosts]);

  const patchPost = (postId: string, patch: (post: CommunityPost) => CommunityPost) =>
    setPosts((prev) => prev.map((post) => (post.id === postId ? patch(post) : post)));

  const handleLike = async (postId: string) => {
    try {
      const res = await togglePostLike(postId);
      patchPost(postId, (p) => ({ ...p, hasLiked: res.liked, likeCount: res.liked ? p.likeCount + 1 : Math.max(p.likeCount - 1, 0) }));
    } catch {
      toast.error("Vui lòng đăng nhập để thích bài viết.");
    }
  };

  const handleSave = async (postId: string) => {
    try {
      const res = await togglePostSave(postId);
      patchPost(postId, (p) => ({ ...p, hasSaved: res.saved, saveCount: res.saved ? p.saveCount + 1 : Math.max(p.saveCount - 1, 0) }));
    } catch {
      toast.error("Vui lòng đăng nhập để lưu bài viết.");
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
      setComments([...(await fetchPostComments(postId))]);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (content: string) => {
    if (!openCommentsId) return;
    const postId = openCommentsId;
    try {
      const created = await createPostComment(postId, content);
      setComments((prev) => [...prev, created]);
      patchPost(postId, (p) => ({ ...p, commentCount: p.commentCount + 1 }));
    } catch {
      toast.error("Không thể gửi bình luận. Vui lòng đăng nhập.");
      throw new Error("comment failed");
    }
  };

  const handleCreatePost = async (input: NewPostInput) => {
    try {
      const created = await createCommunityPost(input);
      setPosts((prev) => [created, ...prev]);
      setComposerOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể đăng bài viết.");
      throw err;
    }
  };

  const handleReport = async ({ reason, details }: { reason: string; details?: string }) => {
    if (!reporting) return false;
    try {
      await submitReport({ targetType: reporting.type, targetId: reporting.id, reason, details });
      return true;
    } catch {
      toast.error("Không thể gửi báo cáo vi phạm.");
      return false;
    }
  };

  const visiblePosts = posts.filter((post) => (activeTab === "WITH_TRIP" ? Boolean(post.tripId) : true));
  const tabs: { id: Tab; label: string }[] = [
    { id: "ALL", label: `Tất cả bài viết (${posts.length})` },
    { id: "WITH_TRIP", label: "Kèm lộ trình chuyến đi" },
  ];

  return (
    <div className="page-stack mx-auto w-full max-w-3xl px-[var(--space-page)] py-[var(--space-section)]">
      <header className="glass flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-title">Khoảnh khắc & kinh nghiệm</h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">Khám phá cảm hứng du lịch, những cung đường thực tế và nhật ký của các phượt thủ.</p>
        </div>
        <Button type="button" className="self-start sm:self-auto" onClick={() => setComposerOpen(true)}>
          <Plus aria-hidden="true" />
          Chia sẻ trải nghiệm
        </Button>
      </header>

      <div role="group" aria-label="Lọc bài viết" className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button key={tab.id} type="button" variant={activeTab === tab.id ? "default" : "outline"} aria-pressed={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4" aria-busy="true" aria-label="Đang tải bảng tin cộng đồng">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="glass border-destructive/30 p-6">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button type="button" onClick={loadPosts} className="mt-4">Thử lại</Button>
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="glass flex flex-col items-center border-dashed px-6 py-14 text-center">
          <h2 className="text-xl font-medium">Chưa có bài viết nào</h2>
          <p className="mt-1 text-sm text-muted-foreground">Hãy là người đầu tiên chia sẻ câu chuyện hành trình hoặc kỷ niệm của bạn!</p>
          <Button type="button" onClick={() => setComposerOpen(true)} className="mt-5">
            <Plus aria-hidden="true" /> Viết bài ngay
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              commentsOpen={openCommentsId === post.id}
              onLike={() => void handleLike(post.id)}
              onSave={() => void handleSave(post.id)}
              onToggleComments={() => void handleToggleComments(post.id)}
              onReport={() => setReporting({ id: post.id, type: "POST" })}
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
