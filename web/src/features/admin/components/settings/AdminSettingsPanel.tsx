"use client";
import { toast } from "@/components/ui/sonner";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import OptionSelect from "@/components/ui/OptionSelect";
import {
  getAdminUsers,
  updateAdminUserRole,
  type AdminUser,
} from "@/features/partner/api/partner";

const roleOptions = [
  { value: "USER", label: "USER (Người dùng thường)" },
  { value: "PARTNER", label: "PARTNER (Đối tác kinh doanh)" },
  { value: "MODERATOR", label: "MODERATOR (Kiểm duyệt viên)" },
  { value: "ADMIN", label: "ADMIN (Quản trị viên toàn quyền)" },
] as const;

export default function AdminSettingsPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      const data = await getAdminUsers();
      setUsers([...data]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách tài khoản.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadUsers(), 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, newRole: AdminUser["role"]) => {
    try {
      setUpdatingId(userId);
      await updateAdminUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)),
      );
      setSuccessMessage(`Đã cập nhật vai trò cho người dùng thành ${newRole}.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể cập nhật quyền người dùng.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <WorkspacePage
      eyebrow="Admin Console"
      title="Quản trị tài khoản & phân quyền"
      description="Quản lý vai trò người dùng (USER, PARTNER, MODERATOR, ADMIN) và lưu vết kiểm toán hệ thống."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="text"
            aria-label="Tìm theo tên hoặc email người dùng"
            placeholder="Tìm theo tên hoặc email người dùng..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field pl-9"
          />
        </div>
        <Button type="button" variant="outline" className="min-h-11" onClick={loadUsers}>
          <RefreshCw className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Làm mới
        </Button>
      </div>

      {successMessage && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-success/30 bg-success-soft p-3 text-sm text-success">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {successMessage}
        </p>
      )}

      {loading ? (
        <div className="mt-6 grid gap-1" aria-busy="true" aria-label="Đang tải danh sách tài khoản">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="glass mt-6 p-6">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button type="button" className="mt-4 min-h-11" onClick={loadUsers}>Thử lại</Button>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="mt-6 glass flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
          <p className="text-base font-medium">Không tìm thấy người dùng phù hợp</p>
        </div>
      ) : (
        <div className="glass scroll-x mt-6 p-2">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="px-4 pb-2 text-xs font-semibold">Người dùng</th>
                <th scope="col" className="px-4 pb-2 text-xs font-semibold">Email liên kết</th>
                <th scope="col" className="px-4 pb-2 text-xs font-semibold">Trạng thái</th>
                <th scope="col" className="px-4 pb-2 text-xs font-semibold">Ngày tham gia</th>
                <th scope="col" className="px-4 pb-2 text-xs font-semibold">Vai trò nền tảng</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-t border-border/70 transition-colors hover:bg-primary-soft/40">
                  <td className="px-4 py-3">
                    <div className="font-medium">{user.fullName}</div>
                    <div className="max-w-[200px] truncate font-mono text-xs text-muted-foreground">{user.id}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-lg border px-2 py-0.5 text-[0.6875rem] font-bold ${
                        user.status === "ACTIVE" ? "border-success/30 bg-success-soft text-success" : "border-destructive/30 bg-destructive/10 text-destructive"
                      }`}
                    >
                      {user.status === "ACTIVE" ? "Hoạt động" : "Bị khóa"}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{new Date(user.createdAt).toLocaleDateString("vi-VN")}</td>
                  <td className="px-4 py-2">
                    <OptionSelect
                      ariaLabel={`Vai trò của ${user.fullName}`}
                      value={user.role}
                      disabled={updatingId === user.id}
                      onChange={(next) => handleRoleChange(user.id, next)}
                      options={roleOptions}
                      className="w-auto min-w-64"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </WorkspacePage>
  );
}
