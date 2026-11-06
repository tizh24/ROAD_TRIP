import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money } from "./book-pricing";

/** Total price and the submit button at the end of the travel-book form. */
export default function OrderBar({ price, ordering, disabled }: { price: number; ordering: boolean; disabled: boolean }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-primary-soft/70 p-5 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm text-muted-foreground">Tổng tiền thanh toán</p>
        <p className="text-2xl font-bold tabular-nums tracking-tight text-primary-ink">{money(price)}</p>
        <p className="text-sm text-success">Miễn phí vận chuyển toàn quốc</p>
      </div>
      <Button type="submit" size="lg" disabled={ordering || disabled}>
        <CreditCard aria-hidden="true" />
        {ordering ? "Đang xử lý..." : "Tiến hành thanh toán"}
      </Button>
    </div>
  );
}
