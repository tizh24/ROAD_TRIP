import { MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PartnerListing } from "@/features/partner/api/partner";

const categoryLabels: Record<string, string> = {
  STAY: "Lưu trú",
  FOOD: "Ẩm thực",
  EXPERIENCE: "Trải nghiệm",
  TRANSPORT: "Thuê xe, đưa đón",
  EQUIPMENT: "Thuê đồ dã ngoại",
};

/** One partner listing: image, category and status, price and the pause / delete actions. */
export default function ListingCard({ listing, onToggleStatus, onDelete }: { listing: PartnerListing; onToggleStatus: () => void; onDelete: () => void }) {
  const active = listing.status === "ACTIVE";
  return (
    <li className="glass flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      {listing.mediaUrls[0] ? (
        // eslint-disable-next-line @next/next/no-img-element -- partner media is uploaded to configurable storage hosts.
        <img src={listing.mediaUrls[0]} alt={listing.title} className="h-24 w-full rounded-xl object-cover sm:w-36" />
      ) : (
        <div className="h-24 w-full rounded-xl bg-border sm:w-36" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">
          {categoryLabels[listing.category] ?? listing.category} · <span className={active ? "font-semibold text-teal" : ""}>{active ? "Đang mở" : "Tạm dừng"}</span>
        </p>
        <h3 className="mt-0.5 line-clamp-1 text-sm font-bold">{listing.title}</h3>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{listing.locationName}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
        <span className="text-sm font-bold tabular-nums">
          {new Intl.NumberFormat("vi-VN").format(listing.priceAmount)} {listing.priceCurrency}
        </span>
        <span className="flex items-center gap-1">
          <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={onToggleStatus}>
            {active ? "Tạm dừng" : "Kích hoạt"}
          </Button>
          <Button type="button" variant="ghost" size="icon" className="size-11 text-destructive hover:text-destructive" title="Xóa dịch vụ" aria-label={`Xóa dịch vụ ${listing.title}`} onClick={onDelete}>
            <Trash2 aria-hidden="true" />
          </Button>
        </span>
      </div>
    </li>
  );
}
