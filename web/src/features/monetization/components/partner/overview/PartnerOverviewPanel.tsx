"use client";
import { notify } from "@/lib/notify";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/shell/WorkspacePage";
import {
  createPartnerListing,
  deletePartnerListing,
  getPartnerListings,
  updatePartnerListing,
  type PartnerListing,
} from "@/features/partner/api/partner";
import ListingCard from "./ListingCard";
import ListingDialog, { type NewListingInput } from "./ListingDialog";
import WorkspaceLinks from "./WorkspaceLinks";
import LoadError from "@/components/ui/LoadError";

/** /partner: listing totals, the partner's own listings and links to the other modules. */
export default function PartnerOverviewPanel() {
  const [listings, setListings] = useState<PartnerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      setListings([...(await getPartnerListings())]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách dịch vụ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadListings(), 0);
    return () => window.clearTimeout(timer);
  }, [loadListings]);

  const handleCreate = async (input: NewListingInput) => {
    try {
      const created = await createPartnerListing({ ...input, status: "ACTIVE" });
      setListings((prev) => [created, ...prev]);
      setDialogOpen(false);
      notify.success("Đã thêm dịch vụ mới.");
    } catch (err) {
      notify.error("Không thể tạo dịch vụ đối tác.", { cause: err });
      throw err;
    }
  };

  const handleToggleStatus = async (listing: PartnerListing) => {
    const nextStatus = listing.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    try {
      await updatePartnerListing(listing.id, { status: nextStatus });
      setListings((prev) => prev.map((item) => (item.id === listing.id ? { ...item, status: nextStatus } : item)));
      notify.success(nextStatus === "ACTIVE" ? "Dịch vụ đã được bật lại." : "Đã tạm dừng dịch vụ.");
    } catch {
      notify.error("Không thể cập nhật trạng thái dịch vụ.");
    }
  };

  const confirmDelete = async () => {
    const listingId = pendingDeleteId;
    setPendingDeleteId(null);
    if (!listingId) return;
    try {
      await deletePartnerListing(listingId);
      setListings((prev) => prev.filter((item) => item.id !== listingId));
      notify.success("Đã xóa dịch vụ.");
    } catch {
      notify.error("Không thể xóa dịch vụ.");
    }
  };

  const activeCount = listings.filter((item) => item.status === "ACTIVE").length;

  return (
    <WorkspacePage
      eyebrow="Partner Portal"
      title="Quản lý dịch vụ đối tác"
      description="Đăng ký và theo dõi danh sách phòng nghỉ, nhà hàng, tour và dịch vụ xe của bạn để kết nối với khách du lịch Tripz."
    >
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Xóa dịch vụ?"
        description="Bạn có chắc chắn muốn xóa dịch vụ này? Thao tác này không thể hoàn tác."
        confirmLabel="Xóa dịch vụ"
        onConfirm={confirmDelete}
        onClose={() => setPendingDeleteId(null)}
      />

      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="glass p-5">
          <dt className="text-xs text-muted-foreground">Tổng dịch vụ niêm yết</dt>
          <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight">{listings.length}</dd>
        </div>
        <div className="glass p-5">
          <dt className="text-xs text-muted-foreground">Đang hoạt động</dt>
          <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight">{activeCount}</dd>
        </div>
      </dl>

      <section className="glass mt-5 p-5" aria-labelledby="listings-title">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 id="listings-title" className="text-base font-bold tracking-tight">Danh sách dịch vụ niêm yết</h2>
          <Button type="button" className="min-h-11 self-start sm:self-auto" onClick={() => setDialogOpen(true)}>
            <Plus aria-hidden="true" /> Thêm dịch vụ mới
          </Button>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-1" aria-busy="true" aria-label="Đang tải danh sách dịch vụ">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <LoadError title="Chưa tải được danh sách dịch vụ" error={error} onRetry={loadListings} />
        ) : listings.length === 0 ? (
          <div className="glass mt-6 border-dashed px-6 py-14 text-center">
            <h3 className="text-sm font-bold">Bạn chưa có dịch vụ nào</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Bấm &ldquo;Thêm dịch vụ mới&rdquo; để niêm yết phòng nghỉ, nhà hàng hoặc tour du lịch đầu tiên.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-3">
            {listings.map((item) => (
              <ListingCard key={item.id} listing={item} onToggleStatus={() => void handleToggleStatus(item)} onDelete={() => setPendingDeleteId(item.id)} />
            ))}
          </ul>
        )}
      </section>

      <WorkspaceLinks />

      <ListingDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSubmit={handleCreate} />
    </WorkspacePage>
  );
}
