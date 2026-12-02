import { Button } from "@/components/ui/button";
import type { Invitation } from "../../api/trip-model";

const statusLabels: Record<Invitation["status"], string> = {
  PENDING: "Đang chờ",
  ACCEPTED: "Đã nhận",
  DECLINED: "Đã từ chối",
  EXPIRED: "Hết hạn",
  REVOKED: "Đã thu hồi",
};

/** Invitations sent for the trip, with a revoke action while they are pending. */
export default function InvitationList({
  invitations,
  pendingInvitationId,
  onRevoke,
}: {
  invitations: readonly Invitation[];
  pendingInvitationId?: string;
  onRevoke: (invitationId: string) => void;
}) {
  return (
    <ul className="mt-2 divide-y divide-border">
      {invitations.map((invitation) => {
        const busy = pendingInvitationId === invitation.id;
        return (
          <li key={invitation.id} className="flex min-h-12 flex-wrap items-center justify-between gap-2 text-sm">
            <span className="min-w-0 break-all">
              {invitation.inviteeEmail} · {invitation.permission === "EDIT" ? "Có thể sửa" : "Chỉ xem"} · {statusLabels[invitation.status]}
            </span>
            {invitation.status === "PENDING" && (
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onRevoke(invitation.id)} className="text-destructive hover:text-destructive">
                {busy ? "Đang thu hồi…" : "Thu hồi"}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
