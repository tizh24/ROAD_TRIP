import { Navigation, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";

const emergency = [
  { number: "113", label: "CSGT / Công an" },
  { number: "115", label: "Cấp cứu y tế" },
  { number: "116", label: "Cứu hộ đường bộ" },
];

/** Cockpit card: live location sharing, the next stop and the emergency numbers. */
export default function CockpitPanel({
  sharing,
  onToggleSharing,
  nextStop,
}: {
  sharing: boolean;
  onToggleSharing: () => void;
  nextStop?: { name: string; address: string };
}) {
  return (
    <section aria-labelledby="location-sharing-title" className="glass space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="location-sharing-title" className="text-xs font-bold tracking-wider uppercase">
          Chia sẻ vị trí với đoàn
        </h2>
        <Button type="button" size="sm" variant={sharing ? "default" : "secondary"} aria-pressed={sharing} onClick={onToggleSharing}>
          <Navigation aria-hidden="true" />
          {sharing ? "Đang bật GPS (nhấn để tắt)" : "Bật chia sẻ vị trí"}
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {sharing ? "Vị trí GPS của bạn đang được chia sẻ cho các thành viên trong đoàn." : "Chỉ chia sẻ khi bạn cho phép và có thể tắt bất cứ lúc nào."}
      </p>
      <div className="rounded-xl border border-teal/20 bg-teal-soft/60 p-3.5">
        <p className="text-[0.6875rem] font-semibold text-teal">Chặng tiếp theo</p>
        <p className="mt-0.5 text-sm font-bold">{nextStop ? nextStop.name : "Bạn đã đến mọi điểm dừng hôm nay"}</p>
        {nextStop && <p className="text-xs text-muted-foreground">{nextStop.address}</p>}
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Hỗ trợ khẩn cấp">
        {emergency.map((item) => (
          <a
            key={item.number}
            href={`tel:${item.number}`}
            className="focus-ring flex min-h-16 flex-col justify-center rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2 transition-colors hover:bg-destructive/10"
          >
            <span className="flex items-center gap-1 text-xl font-bold tabular-nums text-destructive">
              <PhoneCall className="size-3.5" aria-hidden="true" />
              {item.number}
            </span>
            <span className="text-[0.6875rem] text-muted-foreground">{item.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
