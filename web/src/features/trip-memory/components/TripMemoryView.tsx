"use client";
import { toast } from "@/components/ui/sonner";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Camera, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import {
  addTripExpense,
  addTripMemoryPhoto,
  deleteTripExpense,
  getTrip,
  getTripMemory,
  listMembers,
  listTripExpenses,
  updateTripMemory,
} from "@/features/trip-planning/api/trips";
import type {
  Member,
  TripDetail,
  TripExpense,
  TripMemory,
} from "@/features/trip-planning/api/trip-model";
import FeedbackState from "@/components/ui/FeedbackState";

const expenseCategoryLabels: Record<string, string> = {
  FOOD: "Ăn uống",
  STAY: "Lưu trú",
  FUEL: "Xăng xe, cầu đường",
  ACTIVITY: "Vé, trải nghiệm",
  OTHER: "Khác",
};

export default function TripMemoryView({ tripId }: { tripId: string }) {
  const [trip, setTrip] = useState<TripDetail>();
  const [memory, setMemory] = useState<TripMemory>();
  const [expenses, setExpenses] = useState<readonly TripExpense[]>([]);
  const [members, setMembers] = useState<readonly Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  // Photo form state
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");
  const [addingPhoto, setAddingPhoto] = useState(false);

  // Expense form state
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<"FOOD" | "STAY" | "FUEL" | "ACTIVITY" | "OTHER">("FOOD");
  const [description, setDescription] = useState("");
  const [addingExpense, setAddingExpense] = useState(false);

  // Visibility state
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [pendingExpenseId, setPendingExpenseId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [t, m, e, mems] = await Promise.all([
        getTrip(tripId),
        getTripMemory(tripId),
        listTripExpenses(tripId),
        listMembers(tripId),
      ]);
      setTrip(t);
      setMemory(m);
      setExpenses(e);
      setMembers(mems);
      setError(undefined);
    } catch (cause) {
      if (cause instanceof GatewayApiError && cause.code === "TRIP_NOT_FOUND") {
        setError("Không tìm thấy chuyến đi.");
      } else if (cause instanceof GatewayApiError && cause.code === "FORBIDDEN") {
        setError("Bạn không có quyền truy cập nhật ký chuyến đi này.");
      } else {
        setError(cause instanceof Error ? cause.message : "Không thể tải nhật ký hành trình.");
      }
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!photoUrl.trim()) return;
    setAddingPhoto(true);
    try {
      await addTripMemoryPhoto(tripId, { photoUrl: photoUrl.trim(), caption: photoCaption.trim() || null });
      setPhotoUrl("");
      setPhotoCaption("");
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không thể thêm ảnh.");
    } finally {
      setAddingPhoto(false);
    }
  }

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0 || !description.trim()) return;
    setAddingExpense(true);
    try {
      await addTripExpense(tripId, {
        amount: parsedAmount,
        category,
        description: description.trim(),
      });
      setAmount("");
      setDescription("");
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không thể lưu khoản chi tiêu.");
    } finally {
      setAddingExpense(false);
    }
  }

  function handleDeleteExpense(expenseId: string) {
    setPendingExpenseId(expenseId);
  }

  async function confirmDeleteExpense() {
    const expenseId = pendingExpenseId;
    setPendingExpenseId(null);
    if (!expenseId) return;
    try {
      await deleteTripExpense(tripId, expenseId);
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không thể xóa chi tiêu.");
    }
  }

  async function handleVisibilityChange(newVisibility: "PRIVATE" | "UNLISTED" | "PUBLISHED") {
    if (!memory || memory.visibility === newVisibility) return;
    setSavingVisibility(true);
    try {
      await updateTripMemory(tripId, {
        title: memory.title,
        summary: memory.summary,
        visibility: newVisibility,
        coverPhotoUrl: memory.coverPhotoUrl,
      });
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không thể cập nhật quyền hiển thị.");
    } finally {
      setSavingVisibility(false);
    }
  }

  const frame = "page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0";

  if (loading) {
    return (
      <div className={frame} aria-busy="true" aria-label="Đang tải kỷ niệm">
        <div className="glass h-24 animate-pulse" />
        <div className="glass h-96 animate-pulse" />
      </div>
    );
  }

  if (error || !trip || !memory) {
    return (
      <div className={frame}>
        <FeedbackState kind="error" title="Không thể mở nhật ký hành trình" description={error ?? "Dữ liệu nhật ký chưa khả dụng."}>
          <Link href="/dashboard" className="focus-ring mt-3 text-sm font-semibold text-primary hover:underline">
            Về danh sách chuyến đi
          </Link>
        </FeedbackState>
      </div>
    );
  }

  const totalExpenseAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const activeMembersCount = Math.max(members.filter((m) => m.status === "ACTIVE").length, 1);
  const perPersonAmount = Math.round(totalExpenseAmount / activeMembersCount);
  const canEdit = trip.role === "OWNER" || trip.permission === "EDIT";
  const visibilityLabel = memory.visibility === "PUBLISHED" ? "Công khai" : memory.visibility === "UNLISTED" ? "Có liên kết" : "Riêng tư";

  return (
    <div className={frame}>
      <ConfirmDialog
        open={pendingExpenseId !== null}
        title="Xóa khoản chi tiêu?"
        description="Bạn có chắc chắn muốn xóa khoản chi tiêu này? Thao tác này không thể hoàn tác."
        confirmLabel="Xóa khoản chi"
        onConfirm={confirmDeleteExpense}
        onClose={() => setPendingExpenseId(null)}
      />

      <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1">
          <Link href="/dashboard" className="focus-ring inline-flex items-center gap-1 rounded text-xs font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Về danh sách chuyến đi
          </Link>
          <p className="text-xs font-semibold text-primary-ink">Kỷ niệm hành trình · {visibilityLabel}</p>
          <h1 className="text-title break-words">{memory.title || trip.title}</h1>
          <p className="text-xs tabular-nums text-muted-foreground">
            {trip.startDate} → {trip.endDate} · {trip.days.length} ngày khám phá
          </p>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {memory.summary || trip.description || "Hành trình trọn vẹn với những khoảnh khắc đáng nhớ cùng bạn bè."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <Link href={`/road/${trip.id}`}>Xem lộ trình đi đường</Link>
          </Button>
          <Button asChild className="bg-foreground text-background hover:bg-foreground/90">
            <Link href={`/travel-book/${trip.id}`}>
              <BookOpen aria-hidden="true" /> Xuất sách hành trình
            </Link>
          </Button>
        </div>
      </header>

      {trip.role === "OWNER" && (
        <div className="glass flex flex-wrap items-center justify-between gap-3 p-4">
          <label htmlFor="memory-visibility" className="text-xs font-bold">
            Quyền xem kỷ niệm
          </label>
          <select
            id="memory-visibility"
            disabled={savingVisibility}
            value={memory.visibility}
            onChange={(e) => void handleVisibilityChange(e.target.value as "PRIVATE" | "UNLISTED" | "PUBLISHED")}
            className="field w-full sm:w-72"
          >
            <option value="PRIVATE">Chỉ thành viên chuyến đi</option>
            <option value="UNLISTED">Bất kỳ ai có đường link</option>
            <option value="PUBLISHED">Công khai trên cộng đồng</option>
          </select>
        </div>
      )}

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <section className="glass min-w-0 space-y-4 p-5 xl:col-span-7" aria-labelledby="photos-heading">
          <h2 id="photos-heading" className="text-sm font-bold">
            Timeline ảnh kỷ niệm
            <span className="ml-2 text-xs font-normal tabular-nums text-muted-foreground">{memory.photos.length} ảnh</span>
          </h2>

          {canEdit && (
            <form onSubmit={(e) => void handleAddPhoto(e)} className="rounded-2xl border border-dashed border-primary/30 bg-card/70 p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold text-primary-ink">
                <Camera className="size-4" aria-hidden="true" /> Thêm ảnh mới vào nhật ký
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <Input type="url" required value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="Đường dẫn ảnh (URL: https://...)" aria-label="Đường dẫn ảnh" className="field" />
                <Input type="text" value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} placeholder="Ghi chú ảnh (vd: Bình minh Mã Pí Lèng)" aria-label="Ghi chú ảnh" className="field" />
                <Button type="submit" disabled={addingPhoto}>
                  <Plus aria-hidden="true" />
                  {addingPhoto ? "Đang lưu…" : "Thêm ảnh"}
                </Button>
              </div>
            </form>
          )}

          {memory.photos.length === 0 ? (
            <div className="rounded-2xl border border-dashed px-6 py-12 text-center">
              <h3 className="text-base font-semibold">Chưa có ảnh nào được thêm vào kỷ niệm</h3>
              <p className="mt-1 text-sm text-muted-foreground">Hãy thêm ảnh để lưu giữ những chặng đường tuyệt đẹp.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {memory.photos.map((photo) => (
                <li key={photo.id} className="space-y-2 rounded-xl border border-border/80 bg-muted/60 p-3 text-xs">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element -- trip-memory photos are user-uploaded URLs from configurable storage hosts. */}
                    <img src={photo.photoUrl} alt={photo.caption || "Ảnh chuyến đi"} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  {photo.caption && <p className="truncate font-semibold text-foreground">{photo.caption}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass min-w-0 space-y-4 p-5 xl:col-span-5" aria-labelledby="expenses-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="expenses-heading" className="text-sm font-bold">
              Danh sách chi phí thực tế
            </h2>
            <span className="text-sm font-bold tabular-nums text-primary-ink">Tổng: {totalExpenseAmount.toLocaleString("vi-VN")} VND</span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border bg-muted/60 p-3">
              <dt className="text-muted-foreground">Tổng chi tiêu</dt>
              <dd className="mt-0.5 text-base font-bold tabular-nums">{totalExpenseAmount.toLocaleString("vi-VN")}</dd>
            </div>
            <div className="rounded-xl border bg-muted/60 p-3">
              <dt className="text-muted-foreground">Mỗi người ({activeMembersCount} người)</dt>
              <dd className="mt-0.5 text-base font-bold tabular-nums">{perPersonAmount.toLocaleString("vi-VN")}</dd>
            </div>
          </dl>

          {canEdit && (
            <form onSubmit={(e) => void handleAddExpense(e)} className="space-y-3 rounded-2xl border border-dashed border-primary/30 bg-card/70 p-4">
              <h3 className="text-xs font-bold text-primary-ink">Ghi nhận khoản chi tiêu mới</h3>
              <Input type="number" min="1000" step="1000" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Số tiền (VND)" aria-label="Số tiền (VND)" className="field" />
              <select
                aria-label="Hạng mục chi tiêu"
                value={category}
                onChange={(e) => setCategory(e.target.value as "FOOD" | "STAY" | "FUEL" | "ACTIVITY" | "OTHER")}
                className="field"
              >
                <option value="FOOD">Ăn uống (FOOD)</option>
                <option value="STAY">Khách sạn / Homestay (STAY)</option>
                <option value="FUEL">Xăng xe / Vé cầu đường (FUEL)</option>
                <option value="ACTIVITY">Vé tham quan / Trải nghiệm (ACTIVITY)</option>
                <option value="OTHER">Chi phí khác (OTHER)</option>
              </select>
              <Input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nội dung chi tiêu (vd: Ăn trưa Đồng Văn)" aria-label="Nội dung chi tiêu" className="field" />
              <Button type="submit" disabled={addingExpense} className="w-full">
                <Plus aria-hidden="true" />
                {addingExpense ? "Đang lưu…" : "Thêm khoản chi"}
              </Button>
            </form>
          )}

          {expenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed px-6 py-10 text-center">
              <h3 className="text-base font-semibold">Chưa có khoản chi tiêu nào được ghi nhận</h3>
              <p className="mt-1 text-sm text-muted-foreground">Ghi lại các khoản chi để tự động tính tiền chia đều cho cả đoàn.</p>
            </div>
          ) : (
            <ul className="space-y-2 text-xs" aria-label="Các khoản chi">
              {expenses.map((exp) => (
                <li key={exp.id} className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/60 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-foreground">{exp.description}</p>
                    <p className="text-[0.6875rem] text-muted-foreground">{expenseCategoryLabels[exp.category] ?? exp.category}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="font-bold tabular-nums">
                      {exp.amount.toLocaleString("vi-VN")} {exp.currency}
                    </span>
                    {canEdit && (
                      <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" onClick={() => void handleDeleteExpense(exp.id)} aria-label={`Xóa khoản chi ${exp.description}`}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
