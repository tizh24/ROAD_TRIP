import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import OptionSelect from "@/components/ui/OptionSelect";

type Permission = "VIEW" | "EDIT";

/** Email + permission form that creates an invitation, with the resulting share link underneath. */
const permissionOptions = [
  { value: "VIEW", label: "Chỉ xem" },
  { value: "EDIT", label: "Có thể sửa" },
] as const;

export default function InviteForm({
  email,
  permission,
  busy,
  inviting,
  shareLink,
  onEmail,
  onPermission,
  onSubmit,
}: {
  email: string;
  permission: Permission;
  busy: boolean;
  inviting: boolean;
  shareLink?: string;
  onEmail: (value: string) => void;
  onPermission: (value: Permission) => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <>
      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <label className="sr-only" htmlFor="invite-email">
          Email người được mời
        </label>
        <Input id="invite-email" type="email" required value={email} onChange={(event) => onEmail(event.target.value)} className="min-w-0 sm:flex-1" placeholder="ban-dong-hanh@roadtrip.vn" />
        <OptionSelect ariaLabel="Quyền lời mời" value={permission} onChange={onPermission} options={permissionOptions} className="sm:w-40" />
        <Button type="submit" disabled={busy} className="min-h-11">
          {inviting ? "Đang mời…" : "Mời"}
        </Button>
      </form>

      {shareLink && (
        <div className="mt-3 rounded-xl border border-success/30 bg-success-soft p-3 text-sm text-success" role="status">
          Đã tạo lời mời. Liên kết có thể đã được sao chép; bạn cũng có thể{" "}
          <a className="font-medium underline" href={shareLink}>
            mở liên kết mời
          </a>
          .
        </div>
      )}
    </>
  );
}
