import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OrderRecord } from "@/features/billing/api/billing";
import { money } from "../travel-book/book-pricing";

export type Method = "VIETQR" | "MOMO" | "CREDIT_CARD";

const methods: { id: Method; title: string; hint: string }[] = [
  { id: "VIETQR", title: "Chuyển khoản VietQR (Mọi ngân hàng 24/7)", hint: "Quét mã QR tự động điền số tiền và nội dung" },
  { id: "MOMO", title: "Ví MoMo", hint: "Thanh toán nhanh qua ứng dụng MoMo" },
  { id: "CREDIT_CARD", title: "Thẻ Quốc Tế (Visa / Mastercard / JCB)", hint: "Bảo mật tiêu chuẩn PCI-DSS" },
];

/** Pending order: amount, payment method choice and the (honestly disabled) pay button. */
export default function Checkout({ order, method, onMethod }: { order: OrderRecord; method: Method; onMethod: (next: Method) => void }) {
  return (
    <div className="glass mx-auto my-[var(--space-section)] w-[min(40rem,calc(100%-2rem))] p-6 lg:my-0 lg:w-full lg:max-w-2xl">
      <header>
        <p className="text-sm text-muted-foreground">Cổng thanh toán an toàn</p>
        <h1 className="text-title mt-1">{order.title}</h1>
        <dl className="mt-6">
          <dt className="text-sm text-muted-foreground">Tổng số tiền cần thanh toán</dt>
          <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight">{money(order.amount)}</dd>
        </dl>
      </header>

      <fieldset className="mt-10">
        <legend className="text-sm font-bold">Chọn phương thức thanh toán</legend>
        <div className="mt-3 grid gap-2">
          {methods.map((item) => (
            <label
              key={item.id}
              className="flex min-h-16 cursor-pointer items-center justify-between gap-4 rounded-xl border border-border/80 bg-muted/60 px-5 py-3 transition-all hover:bg-card has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
            >
              <span className="min-w-0">
                <span className="block text-sm font-medium">{item.title}</span>
                <span className="block text-sm opacity-70">{item.hint}</span>
              </span>
              <input type="radio" name="payment-method" value={item.id} checked={method === item.id} onChange={() => onMethod(item.id)} className="size-4 shrink-0 accent-primary" />
            </label>
          ))}
        </div>
        {method === "VIETQR" && (
          <p className="mt-3 rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">Thông tin chuyển khoản sẽ hiển thị khi cổng thanh toán được kết nối.</p>
        )}
      </fieldset>

      <div className="mt-8">
        <Button type="button" disabled size="lg" className="min-h-12 w-full">
          <ShieldCheck aria-hidden="true" />
          Chờ cổng thanh toán được kết nối
        </Button>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Đơn chỉ được hoàn tất sau webhook có chữ ký hợp lệ từ nhà cung cấp thanh toán.</p>
      </div>
    </div>
  );
}
