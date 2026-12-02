import Link from "next/link";
import { Book, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OrderRecord } from "@/features/billing/api/billing";
import { money } from "../travel-book/book-pricing";

/** Receipt shown once an order is COMPLETED. */
export default function PaymentSuccess({ order, method }: { order: OrderRecord; method: string }) {
  const rows: [string, React.ReactNode][] = [
    ["Mã đơn hàng", <span key="id" className="break-all font-mono">{order.id}</span>],
    ["Nội dung", order.title],
    ["Số tiền đã trả", <span key="amount" className="tabular-nums">{money(order.amount)}</span>],
    ["Phương thức", order.paymentMethod || method],
    ["Mã giao dịch", <span key="ref" className="font-mono">{order.paymentRef || "Chưa được cung cấp"}</span>],
  ];

  return (
    <div className="glass mx-auto my-[var(--space-section)] w-[min(40rem,calc(100%-2rem))] p-6 lg:my-0 lg:w-full lg:max-w-2xl">
      <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
      <h1 className="text-title mt-4">Thanh toán thành công!</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Cảm ơn bạn. Đơn hàng đã được thanh toán và chuyển sang bộ phận in ấn & hoàn thiện.</p>

      <dl className="mt-8 grid gap-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 rounded-xl border border-border/70 bg-muted/60 px-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {order.itemType === "TRAVEL_BOOK" && order.itemId && (
          <Button asChild className="min-h-11">
            <Link href={`/travel-book/${order.itemId}`}>
              <Book aria-hidden="true" /> Xem trạng thái Travel Book
            </Link>
          </Button>
        )}
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/dashboard">Về bảng điều khiển</Link>
        </Button>
      </div>
    </div>
  );
}
