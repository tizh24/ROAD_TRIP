import { Input } from "@/components/ui/input";

/** Step 2: book title, subtitle and optional cover photo URL. */
export default function CoverFields({
  title,
  subtitle,
  coverPhotoUrl,
  onTitle,
  onSubtitle,
  onCoverPhotoUrl,
}: {
  title: string;
  subtitle: string;
  coverPhotoUrl: string;
  onTitle: (value: string) => void;
  onSubtitle: (value: string) => void;
  onCoverPhotoUrl: (value: string) => void;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-bold">2. Tuỳ chỉnh bìa và tiêu đề</legend>
      <div className="pt-1">
        <label htmlFor="tb-title" className="block text-xs font-semibold">Tên sách in *</label>
        <Input id="tb-title" type="text" required value={title} onChange={(e) => onTitle(e.target.value)} className="field mt-1.5" />
      </div>
      <div>
        <label htmlFor="tb-subtitle" className="block text-xs font-semibold">Tiêu đề phụ / Lời đề tựa</label>
        <Input id="tb-subtitle" type="text" placeholder="Ví dụ: Cung đường hạnh phúc 2026..." value={subtitle} onChange={(e) => onSubtitle(e.target.value)} className="field mt-1.5" />
      </div>
      <div>
        <label htmlFor="tb-cover" className="block text-xs font-semibold">URL ảnh bìa (tuỳ chọn)</label>
        <Input id="tb-cover" type="url" placeholder="https://..." value={coverPhotoUrl} onChange={(e) => onCoverPhotoUrl(e.target.value)} className="field mt-1.5" />
      </div>
    </fieldset>
  );
}
