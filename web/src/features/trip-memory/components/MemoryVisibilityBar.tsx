import OptionSelect from "@/components/ui/OptionSelect";
type Visibility = "PRIVATE" | "UNLISTED" | "PUBLISHED";

const options = [
  { value: "PRIVATE", label: "Chỉ thành viên chuyến đi" },
  { value: "UNLISTED", label: "Bất kỳ ai có đường link" },
  { value: "PUBLISHED", label: "Công khai trên cộng đồng" },
] as const;

/** Owner-only control for who can view the memory. */
export default function MemoryVisibilityBar({ value, saving, onChange }: { value: Visibility; saving: boolean; onChange: (next: Visibility) => void }) {
  return (
    <div className="glass flex flex-wrap items-center justify-between gap-3 p-4">
      <label htmlFor="memory-visibility" className="text-xs font-bold">
        Quyền xem kỷ niệm
      </label>
      <OptionSelect id="memory-visibility" disabled={saving} value={value} onChange={onChange} options={options} className="sm:w-72" />
    </div>
  );
}
