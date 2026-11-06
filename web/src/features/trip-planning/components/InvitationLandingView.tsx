"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { GatewayApiError } from "../api/gateway-request";
import { getInvitation, respondToInvitation } from "../api/trips";
import type { Invitation } from "../api/trip-model";
import { trackAnalytics } from "@/lib/analytics/analytics";
import FeedbackState from "@/components/ui/FeedbackState";
import { Button } from "@/components/ui/button";

export default function InvitationLandingView({ token }: { token: string }) {
  const [invitation, setInvitation] = useState<Invitation>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getInvitation(token)
      .then(setInvitation)
      .catch((cause: unknown) => setError(cause instanceof GatewayApiError ? cause.message : "Không thể tải lời mời."));
  }, [token]);

  async function respond(action: "accept" | "decline") {
    setBusy(true);
    setError(undefined);
    try {
      const result = await respondToInvitation(token, action);
      setInvitation(result);
      if (action === "accept") trackAnalytics("member_invitation_accepted", { permission: result.permission }, { dedupeKey: result.id });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật lời mời.");
    } finally {
      setBusy(false);
    }
  }

  const frame = "mx-auto grid w-full max-w-lg place-items-center px-[var(--space-page)] py-[var(--space-section)] lg:min-h-[calc(100dvh-2.5rem)] lg:px-0";
  if (error) {
    return (
      <div className={frame}>
        <FeedbackState kind="error" title="Lời mời không khả dụng" description={error}>
          <Link className="focus-ring mt-2 inline-block text-sm font-semibold text-primary hover:underline" href="/dashboard">
            Về chuyến đi
          </Link>
        </FeedbackState>
      </div>
    );
  }
  if (!invitation) {
    return (
      <div className={frame} aria-busy="true">
        <div className="glass h-48 w-full animate-pulse" />
      </div>
    );
  }

  const pending = invitation.status === "PENDING";
  const statusText = { PENDING: "Đang chờ phản hồi", ACCEPTED: "Đã chấp nhận", DECLINED: "Đã từ chối" } as Record<string, string>;
  return (
    <div className={frame}>
      <section className="glass w-full space-y-4 p-7 shadow-md" aria-labelledby="invite-title">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-ink">
            <Mail className="size-3.5" aria-hidden="true" /> Lời mời tham gia
          </span>
          <span className="rounded-lg bg-muted px-2.5 py-1 text-[0.6875rem] font-semibold text-muted-foreground" aria-live="polite">
            {statusText[invitation.status] ?? invitation.status}
          </span>
        </div>
        <h1 id="invite-title" className="text-title">Lời mời chuyến đi</h1>
        <div className="rounded-xl border border-primary/20 bg-primary-soft/70 p-4 text-sm">
          Bạn được mời với quyền <strong>{invitation.permission === "EDIT" ? "Chỉnh sửa (Editor)" : "Chỉ xem (Viewer)"}</strong>.
        </div>
        {pending && (
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" disabled={busy} onClick={() => void respond("decline")}>Từ chối</Button>
            <Button disabled={busy} onClick={() => void respond("accept")}>Chấp nhận &amp; tham gia</Button>
          </div>
        )}
        {invitation.status === "ACCEPTED" && (
          <Button asChild>
            <Link href={`/planner/${invitation.tripId}`}>Mở chuyến đi</Link>
          </Button>
        )}
        {invitation.status !== "ACCEPTED" && (
          <Link className="focus-ring inline-block text-sm font-semibold text-primary hover:underline" href="/dashboard">
            Về danh sách chuyến đi
          </Link>
        )}
      </section>
    </div>
  );
}
