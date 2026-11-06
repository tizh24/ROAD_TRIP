"use client";

import { useState } from "react";
import { Camera, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripMemory } from "@/features/trip-planning/api/trip-model";

/** Photo album card: add-photo form (editors only) and the photo grid. */
export default function PhotoTimeline({
  photos,
  canEdit,
  onAdd,
}: {
  photos: TripMemory["photos"];
  canEdit: boolean;
  onAdd: (photoUrl: string, caption: string | null) => Promise<void>;
}) {
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [adding, setAdding] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!url.trim()) return;
    setAdding(true);
    try {
      await onAdd(url.trim(), caption.trim() || null);
      setUrl("");
      setCaption("");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="glass min-w-0 space-y-4 p-5 xl:col-span-7" aria-labelledby="photos-heading">
      <h2 id="photos-heading" className="text-sm font-bold">
        Timeline ảnh kỷ niệm
        <span className="ml-2 text-xs font-normal tabular-nums text-muted-foreground">{photos.length} ảnh</span>
      </h2>

      {canEdit && (
        <form onSubmit={(event) => void submit(event)} className="rounded-2xl border border-dashed border-primary/30 bg-card/70 p-4">
          <h3 className="flex items-center gap-2 text-xs font-bold text-primary-ink">
            <Camera className="size-4" aria-hidden="true" /> Thêm ảnh mới vào nhật ký
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Đường dẫn ảnh (URL: https://...)" aria-label="Đường dẫn ảnh" className="field" />
            <Input type="text" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Ghi chú ảnh (vd: Bình minh Mã Pí Lèng)" aria-label="Ghi chú ảnh" className="field" />
            <Button type="submit" disabled={adding}>
              <Plus aria-hidden="true" />
              {adding ? "Đang lưu…" : "Thêm ảnh"}
            </Button>
          </div>
        </form>
      )}

      {photos.length === 0 ? (
        <div className="rounded-2xl border border-dashed px-6 py-12 text-center">
          <h3 className="text-base font-semibold">Chưa có ảnh nào được thêm vào kỷ niệm</h3>
          <p className="mt-1 text-sm text-muted-foreground">Hãy thêm ảnh để lưu giữ những chặng đường tuyệt đẹp.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo) => (
            <li key={photo.id} className="space-y-2 rounded-xl border border-border/80 bg-muted/60 p-3 text-xs">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- trip-memory photos are user-uploaded URLs from configurable storage hosts. */}
                <img src={photo.photoUrl} alt={photo.caption || "Ảnh chuyến đi"} className="h-full w-full object-cover" loading="lazy" />
              </div>
              {photo.caption && <p className="truncate font-semibold text-foreground">{photo.caption}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
