"use client";

import { useSyncExternalStore } from "react";
import { Globe } from "lucide-react";

const zones = [
  { city: "Sài Gòn / Hà Nội", zone: "Asia/Ho_Chi_Minh", offset: "GMT+7 · Giờ chuẩn đoàn xe" },
  { city: "Tokyo", zone: "Asia/Tokyo", offset: "GMT+9" },
  { city: "London", zone: "Europe/London", offset: "GMT+0/+1" },
  { city: "New York", zone: "America/New_York", offset: "GMT-5/-4" },
];

// One shared 30s ticker; the server snapshot is 0 so markup matches before hydration.
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}
const clockNow = () => Math.floor(Date.now() / 30_000) * 30_000;

export default function WorldClock() {
  const now = useSyncExternalStore(subscribeClock, clockNow, () => 0);

  return (
    <section className="glass space-y-3.5 p-5" aria-label="Giờ các nơi">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-foreground/80 uppercase">
          <Globe className="size-4 text-primary" aria-hidden="true" />
          Giờ các nơi
        </h2>
        <span className="rounded-lg bg-teal-soft px-2 py-0.5 text-[0.625rem] font-semibold text-teal">Đồng bộ</span>
      </div>
      <ul className="space-y-2.5">
        {zones.map(({ city, zone, offset }, index) => (
          <li
            key={zone}
            className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
              index === 0 ? "border-primary/30 bg-primary-soft/70" : "border-border/60 bg-muted/60"
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold">{city}</span>
              <span className="block truncate text-[0.625rem] text-muted-foreground">{offset}</span>
            </span>
            <span className="font-mono text-sm font-bold text-primary-ink tabular-nums" suppressHydrationWarning>
              {now
                ? new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }).format(now)
                : "--:--"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
