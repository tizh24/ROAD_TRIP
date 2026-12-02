"use client";
import { notify } from "@/lib/notify";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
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
import ExpensePanel from "./ExpensePanel";
import MemoryHeader from "./MemoryHeader";
import MemoryVisibilityBar from "./MemoryVisibilityBar";
import PhotoTimeline from "./PhotoTimeline";

export default function TripMemoryView({ tripId }: { tripId: string }) {
  const [trip, setTrip] = useState<TripDetail>();
  const [memory, setMemory] = useState<TripMemory>();
  const [expenses, setExpenses] = useState<readonly TripExpense[]>([]);
  const [members, setMembers] = useState<readonly Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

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

  async function handleAddPhoto(photoUrl: string, caption: string | null) {
    try {
      await addTripMemoryPhoto(tripId, { photoUrl, caption });
      await load();
      notify.success("Đã thêm ảnh vào kỷ niệm.");
    } catch (cause) {
      notify.error("Không thể thêm ảnh.", { cause: cause });
    }
  }

  async function handleAddExpense(input: { amount: number; category: "FOOD" | "STAY" | "FUEL" | "ACTIVITY" | "OTHER"; description: string }) {
    try {
      await addTripExpense(tripId, input);
      await load();
      notify.success("Đã ghi nhận khoản chi.");
    } catch (cause) {
      notify.error("Không thể lưu khoản chi tiêu.", { cause: cause });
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
      notify.success("Đã xóa khoản chi.");
    } catch (cause) {
      notify.error("Không thể xóa chi tiêu.", { cause: cause });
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
      notify.success("Đã cập nhật quyền xem kỷ niệm.");
    } catch (cause) {
      notify.error("Không thể cập nhật quyền hiển thị.", { cause: cause });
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

  const activeMembersCount = Math.max(members.filter((m) => m.status === "ACTIVE").length, 1);
  const canEdit = trip.role === "OWNER" || trip.permission === "EDIT";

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

      <MemoryHeader trip={trip} memory={memory} />

      {trip.role === "OWNER" && <MemoryVisibilityBar value={memory.visibility} saving={savingVisibility} onChange={(next) => void handleVisibilityChange(next)} />}

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-12">
        <PhotoTimeline photos={memory.photos} canEdit={canEdit} onAdd={handleAddPhoto} />
        <ExpensePanel expenses={expenses} memberCount={activeMembersCount} canEdit={canEdit} onAdd={handleAddExpense} onDelete={handleDeleteExpense} />
      </div>
    </div>
  );
}
