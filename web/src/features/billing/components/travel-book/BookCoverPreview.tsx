import { formatPricing, type BookFormat } from "./book-pricing";

/** Live preview of the printed cover plus a short spec list. Sticks beside the form on large screens. */
export default function BookCoverPreview({
  format,
  title,
  subtitle,
  coverPhotoUrl,
  pageCount,
}: {
  format: BookFormat;
  title: string;
  subtitle: string;
  coverPhotoUrl: string;
  pageCount: number;
}) {
  const rows: [string, string][] = [
    ["Quy cách in", formatPricing[format].label],
    ["Số trang", `${pageCount} trang màu cao cấp`],
    ["Đóng gói", "Hộp quà tặng Tripz bảo vệ"],
  ];

  return (
    <aside className="glass p-5 lg:col-span-5">
      <div className="lg:sticky lg:top-6">
        <p className="text-xs text-muted-foreground">Mô phỏng bản in thực tế ({format})</p>
        <div className="relative mt-3 flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-sky-600 via-sky-500 to-cyan-500 p-6 text-white shadow-md">
          {coverPhotoUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- a travel-book cover can reference user-uploaded media from variable hosts.
            <img src={coverPhotoUrl} alt="Cover" className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay" />
          )}
          <div className="relative z-10 flex items-center justify-between text-xs opacity-80">
            <span className="tracking-widest">TRIPZ EDITION</span>
            <span className="tabular-nums">{pageCount} PAGES</span>
          </div>
          <div className="relative z-10 my-auto text-center">
            <h2 className="text-3xl font-medium tracking-tight">{title || "Tên chuyến đi"}</h2>
            {subtitle && <p className="mx-auto mt-2 max-w-xs text-sm italic opacity-80">{subtitle}</p>}
          </div>
          <div className="relative z-10 border-t border-primary-foreground/20 pt-3 text-center text-xs opacity-60">Tuyển tập kỷ niệm phượt</div>
        </div>

        <dl className="mt-4 grid gap-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 rounded-xl border border-border/70 bg-muted/60 px-4 py-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
