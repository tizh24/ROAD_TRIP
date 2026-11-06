type Visibility = "PRIVATE" | "UNLISTED" | "PUBLISHED";

/** Owner-only control for who can view the memory. */
export default function MemoryVisibilityBar({ value, saving, onChange }: { value: Visibility; saving: boolean; onChange: (next: Visibility) => void }) {
  return (
    <div className="glass flex flex-wrap items-center justify-between gap-3 p-4">
      <label htmlFor="memory-visibility" className="text-xs font-bold">
        Quyền xem kỷ niệm
      </label>
      <select id="memory-visibility" disabled={saving} value={value} onChange={(event) => onChange(event.target.value as Visibility)} className="field w-full sm:w-72">
        <option value="PRIVATE">Chỉ thành viên chuyến đi</option>
        <option value="UNLISTED">Bất kỳ ai có đường link</option>
        <option value="PUBLISHED">Công khai trên cộng đồng</option>
      </select>
    </div>
  );
}
