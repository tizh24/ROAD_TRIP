import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Filter pills with counts plus a search box, shared by the member and invitation lists. */
export default function ListControls({
  searchLabel,
  query,
  onQuery,
  filterLabel,
  filters,
  active,
  onFilter,
}: {
  searchLabel: string;
  query: string;
  onQuery: (value: string) => void;
  filterLabel: string;
  filters: { id: string; label: string; count: number }[];
  active: string;
  onFilter: (id: string) => void;
}) {
  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div role="group" aria-label={filterLabel} className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <Button key={item.id} type="button" size="sm" variant={active === item.id ? "default" : "outline"} aria-pressed={active === item.id} className="min-h-9" onClick={() => onFilter(item.id)}>
            {item.label}
            <span className="tabular-nums opacity-70">{item.count}</span>
          </Button>
        ))}
      </div>
      <Input type="search" aria-label={searchLabel} placeholder={searchLabel} value={query} onChange={(event) => onQuery(event.target.value)} className="sm:w-64" />
    </div>
  );
}
