import { Button } from "@/components/ui/button";
import { memberLabel } from "../../api/collaboration-model";
import type { Member } from "../../api/trip-model";

/** Members of the trip with a permission select and a remove button for non-owners. */
export default function MemberList({
  members,
  pendingUserId,
  onPermission,
  onRemove,
}: {
  members: readonly Member[];
  pendingUserId?: string;
  onPermission: (userId: string, permission: "VIEW" | "EDIT") => void;
  onRemove: (member: Member) => void;
}) {
  return (
    <ul className="mt-3 grid gap-2" aria-label="Thành viên chuyến đi">
      {members.map((member) => {
        const busy = pendingUserId === member.userId;
        const label = memberLabel(member);
        return (
          <li key={member.userId} className="flex min-h-14 flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/60 px-4 py-2 text-sm">
            <strong className="min-w-0 font-medium">{label}</strong>
            {member.role === "MEMBER" && (
              <span className="flex gap-2">
                <select
                  aria-label={`Quyền của ${label}`}
                  disabled={busy}
                  value={member.permission}
                  onChange={(event) => onPermission(member.userId, event.target.value as "VIEW" | "EDIT")}
                  className="field min-h-9 w-auto py-1"
                >
                  <option value="VIEW">Chỉ xem</option>
                  <option value="EDIT">Có thể sửa</option>
                </select>
                <Button type="button" variant="outline" size="sm" disabled={busy} aria-label={`Gỡ ${label}`} onClick={() => onRemove(member)} className="text-destructive hover:text-destructive">
                  {busy ? "Đang xử lý…" : "Gỡ"}
                </Button>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
