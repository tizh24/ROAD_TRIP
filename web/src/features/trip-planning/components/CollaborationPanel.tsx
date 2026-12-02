"use client";

import { useCallback, useEffect, useState } from "react";
import {
  changeMemberPermission,
  createInvitation,
  listInvitations,
  listMembers,
  removeMember,
  revokeInvitation,
} from "../api/trips";
import type { Invitation, Member } from "../api/trip-model";
import {
  COLLAB_PAGE_SIZE,
  countInvitations,
  countMembers,
  memberLabel,
  selectInvitations,
  selectMembers,
  type InvitationFilter,
  type MemberFilter,
} from "../api/collaboration-model";
import { trackAnalytics } from "@/lib/analytics/analytics";
import FeedbackState from "@/components/ui/FeedbackState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InvitationList from "./collaboration/InvitationList";
import InviteForm from "./collaboration/InviteForm";
import ListControls from "./collaboration/ListControls";
import LoadMore from "./collaboration/LoadMore";
import MemberList from "./collaboration/MemberList";
import { notify } from "@/lib/notify";

type PendingAction = "invite" | `member:${string}` | `invitation:${string}`;

export default function CollaborationPanel({ tripId }: { tripId: string }) {
  const [members, setMembers] = useState<readonly Member[]>([]);
  const [invitations, setInvitations] = useState<readonly Invitation[]>([]);
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"VIEW" | "EDIT">("VIEW");
  const [shareLink, setShareLink] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<PendingAction>();
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("ALL");
  const [memberQuery, setMemberQuery] = useState("");
  const [memberPage, setMemberPage] = useState({ key: "", size: COLLAB_PAGE_SIZE });
  const [memberToRemove, setMemberToRemove] = useState<Member>();
  const [invitationFilter, setInvitationFilter] = useState<InvitationFilter>("PENDING");
  const [invitationQuery, setInvitationQuery] = useState("");
  const [invitationPage, setInvitationPage] = useState({ key: "", size: COLLAB_PAGE_SIZE });

  const load = useCallback(async () => {
    const [nextMembers, nextInvitations] = await Promise.all([
      listMembers(tripId),
      listInvitations(tripId),
    ]);
    setMembers(nextMembers);
    setInvitations(nextInvitations);
  }, [tripId]);

  useEffect(() => {
    let active = true;
    Promise.all([listMembers(tripId), listInvitations(tripId)])
      .then(([nextMembers, nextInvitations]) => {
        if (!active) return;
        setMembers(nextMembers);
        setInvitations(nextInvitations);
        setError(undefined);
      })
      .catch((cause: unknown) => {
        if (active) setError(message(cause, "Không thể tải cộng tác viên."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tripId]);

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    setPendingAction("invite");
    setError(undefined);
    try {
      const invitation = await createInvitation(tripId, email, permission);
      trackAnalytics("member_invited", { permission }, { dedupeKey: invitation.id });
      const link = `${window.location.origin}/trip-invitations/${encodeURIComponent(invitation.token)}`;
      setShareLink(link);
      setEmail("");
      await load();
      let copied = true;
      try {
        await navigator.clipboard?.writeText(link);
      } catch {
        copied = false; // The visible link remains available when clipboard permission is denied.
      }
      notify.success(copied ? "Đã tạo lời mời và sao chép liên kết." : "Đã tạo lời mời. Hãy sao chép liên kết bên dưới để gửi.")
    } catch (cause) {
      notify.error("Không thể tạo lời mời.", { cause });
    } finally {
      setPendingAction(undefined);
    }
  }

  async function updateMember(userId: string, nextPermission: "VIEW" | "EDIT") {
    setPendingAction(`member:${userId}`);
    setError(undefined);
    try {
      await changeMemberPermission(tripId, userId, nextPermission);
      await load();
      notify.success(nextPermission === "EDIT" ? "Đã cho phép chỉnh sửa." : "Đã chuyển sang chỉ xem.");
    } catch (cause) {
      notify.error("Không thể cập nhật quyền.", { cause });
    } finally {
      setPendingAction(undefined);
    }
  }

  async function remove(userId: string) {
    setPendingAction(`member:${userId}`);
    setError(undefined);
    try {
      await removeMember(tripId, userId);
      await load();
      notify.success("Đã gỡ thành viên khỏi chuyến đi.");
    } catch (cause) {
      notify.error("Không thể gỡ thành viên.", { cause });
    } finally {
      setPendingAction(undefined);
    }
  }

  async function revoke(invitationId: string) {
    setPendingAction(`invitation:${invitationId}`);
    setError(undefined);
    try {
      await revokeInvitation(tripId, invitationId);
      await load();
      notify.success("Đã thu hồi lời mời.");
    } catch (cause) {
      notify.error("Không thể thu hồi lời mời.", { cause });
    } finally {
      setPendingAction(undefined);
    }
  }

  const memberPageKey = `${memberFilter}|${memberQuery}`;
  const memberSize = memberPage.key === memberPageKey ? memberPage.size : COLLAB_PAGE_SIZE;
  const memberRows = selectMembers(members, { filter: memberFilter, query: memberQuery });
  const visibleMembers = memberRows.slice(0, memberSize);

  const invitationPageKey = `${invitationFilter}|${invitationQuery}`;
  const invitationSize = invitationPage.key === invitationPageKey ? invitationPage.size : COLLAB_PAGE_SIZE;
  const invitationRows = selectInvitations(invitations, { filter: invitationFilter, query: invitationQuery });
  const visibleInvitations = invitationRows.slice(0, invitationSize);

  const memberFilters: { id: MemberFilter; label: string }[] = [
    { id: "ALL", label: "Tất cả" },
    { id: "EDIT", label: "Có thể sửa" },
    { id: "VIEW", label: "Chỉ xem" },
  ];
  const invitationFilters: { id: InvitationFilter; label: string }[] = [
    { id: "PENDING", label: "Đang chờ" },
    { id: "ALL", label: "Tất cả" },
  ];

  return (
    <section aria-labelledby="collaboration-title" className="glass p-5">
      <h2 id="collaboration-title" className="flex items-center gap-2 text-sm font-semibold">
        Cộng tác viên
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Cùng lập kế hoạch với bạn đồng hành.</p>
      {error && <div className="mt-5"><FeedbackState kind="error" title="Không thể cập nhật cộng tác viên" description={error} actionLabel="Thử lại" onAction={() => void load().catch(() => undefined)} /></div>}

      <InviteForm
        email={email}
        permission={permission}
        busy={pendingAction !== undefined}
        inviting={pendingAction === "invite"}
        shareLink={shareLink}
        onEmail={setEmail}
        onPermission={setPermission}
        onSubmit={(event) => void invite(event)}
      />

      <div className="mt-8">
        <h3 className="text-sm font-bold">
          Thành viên
          <span className="ml-2 text-sm font-normal tabular-nums text-muted-foreground">{memberRows.length}</span>
        </h3>
        <ListControls
          searchLabel="Tìm thành viên"
          query={memberQuery}
          onQuery={setMemberQuery}
          filterLabel="Lọc thành viên theo quyền"
          filters={memberFilters.map((item) => ({ ...item, count: countMembers(members, item.id) }))}
          active={memberFilter}
          onFilter={(id) => setMemberFilter(id as MemberFilter)}
        />
        {loading ? (
          <p className="mt-4 text-sm text-muted-foreground">Đang tải thành viên…</p>
        ) : memberRows.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Không có thành viên phù hợp.</p>
        ) : (
          <MemberList
            members={visibleMembers}
            pendingUserId={pendingAction?.startsWith("member:") ? pendingAction.slice(7) : undefined}
            onPermission={(userId, next) => void updateMember(userId, next)}
            onRemove={setMemberToRemove}
          />
        )}
        <LoadMore shown={visibleMembers.length} total={memberRows.length} noun="thành viên" onMore={() => setMemberPage({ key: memberPageKey, size: memberSize + COLLAB_PAGE_SIZE })} />
      </div>

      {invitations.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-bold">
            Lời mời
            <span className="ml-2 text-sm font-normal tabular-nums text-muted-foreground">{invitationRows.length}</span>
          </h3>
          <ListControls
            searchLabel="Tìm lời mời theo email"
            query={invitationQuery}
            onQuery={setInvitationQuery}
            filterLabel="Lọc lời mời theo trạng thái"
            filters={invitationFilters.map((item) => ({ ...item, count: countInvitations(invitations, item.id) }))}
            active={invitationFilter}
            onFilter={(id) => setInvitationFilter(id as InvitationFilter)}
          />
          {invitationRows.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Không có lời mời phù hợp.</p>
          ) : (
            <InvitationList
              invitations={visibleInvitations}
              pendingInvitationId={pendingAction?.startsWith("invitation:") ? pendingAction.slice(11) : undefined}
              onRevoke={(id) => void revoke(id)}
            />
          )}
          <LoadMore shown={visibleInvitations.length} total={invitationRows.length} noun="lời mời" onMore={() => setInvitationPage({ key: invitationPageKey, size: invitationSize + COLLAB_PAGE_SIZE })} />
        </div>
      )}

      <ConfirmDialog
        open={memberToRemove !== undefined}
        title="Gỡ thành viên khỏi chuyến đi?"
        description={memberToRemove ? `${memberLabel(memberToRemove)} sẽ không còn truy cập được chuyến đi này. Bạn có thể mời lại sau.` : ""}
        confirmLabel="Gỡ thành viên"
        busy={memberToRemove !== undefined && pendingAction === `member:${memberToRemove.userId}`}
        onClose={() => setMemberToRemove(undefined)}
        onConfirm={() => {
          const target = memberToRemove;
          if (!target) return;
          void remove(target.userId).finally(() => setMemberToRemove(undefined));
        }}
      />
    </section>
  );
}

function message(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}
