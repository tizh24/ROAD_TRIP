import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OrderRecord } from "@/features/billing/api/billing";
import { money } from "../travel-book/book-pricing";

/** /payment without an orderId: header card and the user's orders. */
export default function OrderList({ orders, error }: { orders: readonly OrderRecord[]; error?: string }) {
  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="glass p-5">
        <h1 className="text-title">Các giao dịch của bạn</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Danh sách các đơn in Travel Book và dịch vụ đối tác bạn đã tạo.</p>
      </header>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="glass flex flex-col items-center border-dashed px-6 py-14 text-center">
          <h2 className="text-sm font-bold">Chưa có giao dịch nào</h2>
          <p className="mt-1 text-sm text-muted-foreground">Bạn chưa có đơn đặt in Travel Book hoặc thanh toán nào đang chờ.</p>
          <Button asChild className="mt-6 min-h-11">
            <Link href="/trips">Về danh sách chuyến đi</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="glass flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2 className="truncate text-base font-medium">{order.title}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  <span className={order.status === "COMPLETED" ? "text-success" : ""}>{order.status === "COMPLETED" ? "Đã thanh toán" : "Chờ thanh toán"}</span>
                  {" · "}Ngày tạo: {new Date(order.createdAt).toLocaleDateString("vi-VN")} · Mã đơn: <span className="font-mono">{order.id.slice(0, 8)}</span>
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold tabular-nums">{money(order.amount)}</span>
                {order.status === "PENDING" && (
                  <Button asChild size="sm" className="min-h-11">
                    <Link href={`/payment?orderId=${order.id}`}>
                      Thanh toán ngay <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
