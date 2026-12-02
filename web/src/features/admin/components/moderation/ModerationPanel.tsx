"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import {
  fetchModerationReports,
  resolveModerationReport,
  setPostModerationStatus,
  type ModerationReport,
} from "@/features/community/api/community";

const targetLabel: Record<string, string> = { POST: "Bài viết", COMMENT: "Bình luận", TRIP: "Chuyến đi", USER: "Người dùng" };
const isOpen = (report: ModerationReport) => report.status === "PENDING" || report.status === "OPEN";

function statusLabel(status: string) {
  if (status === "RESOLVED") return "Đã xử lý";
  if (status === "DISMISSED") return "Đã bỏ qua";
  return "Chờ xử lý";
}

/** Moderation queue backed by GET/PATCH /community/moderation/*. Hiding a post is a separate, explicit action. */
export default function ModerationPanel() {
  const [reports, setReports] = useState<readonly ModerationReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [busyId, setBusyId] = useState<string>();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [onlyOpen, setOnlyOpen] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setReports(await fetchModerationReports());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải hàng đợi kiểm duyệt.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function resolve(report: ModerationReport, status: "RESOLVED" | "DISMISSED", hidePost = false) {
    setBusyId(report.id);
    try {
      if (hidePost && report.target_type === "POST") await setPostModerationStatus(report.target_id, "HIDDEN");
      await resolveModerationReport(report.id, status, notes[report.id]?.trim() || undefined);
      setReports((prev) => prev.map((item) => (item.id === report.id ? { ...item, status } : item)));
      toast.success(hidePost ? "Đã ẩn bài viết và đóng báo cáo." : "Đã cập nhật báo cáo.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể xử lý báo cáo.");
    } finally {
      setBusyId(undefined);
    }
  }

  const visible = onlyOpen ? reports.filter(isOpen) : reports;
  const openCount = reports.filter(isOpen).length;

  return (
    <WorkspacePage
      eyebrow="Admin Console"
      title="Hàng đợi kiểm duyệt"
      description="Báo cáo từ cộng đồng. Mỗi quyết định được ghi cùng ghi chú và người xử lý."
      status={`Chờ xử lý: ${openCount}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Lọc báo cáo" className="inline-flex gap-1 rounded-xl border bg-muted p-1">
          {[{ v: true, l: "Chờ xử lý" }, { v: false, l: "Tất cả" }].map((tab) => (
            <button
              key={tab.l}
              type="button"
              aria-pressed={onlyOpen === tab.v}
              onClick={() => setOnlyOpen(tab.v)}
              className={`focus-ring min-h-11 rounded-lg px-3 text-xs font-semibold sm:min-h-9 ${onlyOpen === tab.v ? "bg-card text-primary-ink shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
            >
              {tab.l}
            </button>
          ))}
        </div>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => void load()}>Làm mới</Button>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-2" aria-busy="true" aria-label="Đang tải báo cáo">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-28 rounded-2xl" />)}
        </div>
      ) : error ? (
        <div className="glass mt-6 p-6">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button type="button" className="mt-4 min-h-11" onClick={() => void load()}>Thử lại</Button>
        </div>
      ) : visible.length === 0 ? (
        <div className="glass mt-6 border-dashed px-6 py-14 text-center">
          <h2 className="text-sm font-bold">Hàng đợi đang trống</h2>
          <p className="mt-1 text-sm text-muted-foreground">Báo cáo từ hộp thoại Report trên /feed sẽ xuất hiện tại đây.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {visible.map((report) => (
            <li key={report.id} className="glass p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{targetLabel[report.target_type] ?? report.target_type}: {report.reason}</p>
                  {report.details && <p className="mt-1 text-sm text-muted-foreground">{report.details}</p>}
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {report.target_id} · {new Date(report.created_at).toLocaleString("vi-VN")}
                  </p>
                </div>
                <span className="rounded-lg border px-2 py-0.5 text-[0.6875rem] font-bold">{statusLabel(report.status)}</span>
              </div>
              {isOpen(report) && (
                <div className="mt-3 grid gap-3">
                  <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                    Ghi chú xử lý
                    <Textarea
                      value={notes[report.id] ?? ""}
                      onChange={(event) => setNotes((prev) => ({ ...prev, [report.id]: event.target.value }))}
                      rows={2}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {report.target_type === "POST" && (
                      <Button type="button" variant="destructive" className="min-h-11" disabled={busyId === report.id} onClick={() => void resolve(report, "RESOLVED", true)}>
                        Ẩn bài viết và đóng
                      </Button>
                    )}
                    <Button type="button" className="min-h-11" disabled={busyId === report.id} onClick={() => void resolve(report, "RESOLVED")}>Đã xử lý</Button>
                    <Button type="button" variant="outline" className="min-h-11" disabled={busyId === report.id} onClick={() => void resolve(report, "DISMISSED")}>Bỏ qua</Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </WorkspacePage>
  );
}
