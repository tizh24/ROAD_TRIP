"use client";

import Link from "next/link";
import { BookOpen, CreditCard, Landmark } from "lucide-react";
import { previewApi } from "../api/preview";
import { cell, DataTable, Section } from "./bits";
import { formatDay, formatMoney } from "./format";
import PreviewBoundary from "./PreviewBoundary";
import StatusPill from "./StatusPill";

/** /travel-book: printed travel books. TODO(preview-data): real source is the billing/travel-books service. */
export function TravelBooksScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.travelBooks} title="sổ tay du lịch">
      {(books) => (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <li key={book.id} className="glass flex flex-col gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary-ink"><BookOpen className="size-5" aria-hidden="true" /></span>
              <div className="min-w-0">
                <h2 className="line-clamp-2 text-xl">{book.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{book.format === "HARDCOVER" ? "Bìa cứng" : "Bìa mềm"} · {book.pages} trang</p>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
                <StatusPill status={book.status} />
                <span className="tabular-nums">{formatMoney(book.total, book.currency)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{book.orderedAt ? `Đặt ngày ${formatDay(book.orderedAt)}` : "Chưa đặt in"}</span>
                <Link href={`/travel-book/${book.tripId}`} className="font-semibold text-primary-ink hover:underline">{book.status === "DRAFT" ? "Hoàn thiện" : "Xem chi tiết"}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PreviewBoundary>
  );
}

const tones: Record<string, string> = {
  amber: "from-amber-200 to-orange-300", rose: "from-rose-200 to-pink-300", sky: "from-sky-200 to-cyan-300", emerald: "from-emerald-200 to-teal-300",
};

/** /profile/collections: saved places, routes and posts. TODO(preview-data): needs a collections service. */
export function CollectionsScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.collections} title="bộ sưu tập">
      {(items) => (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((collection) => (
            <li key={collection.id} className="glass overflow-hidden">
              <div aria-hidden="true" className={`h-28 bg-gradient-to-br ${tones[collection.tone] ?? tones.amber}`} />
              <div className="space-y-1 p-5">
                <h2 className="line-clamp-2 text-lg">{collection.name}</h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">{collection.description}</p>
                <p className="pt-2 font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">{collection.itemCount} mục · cập nhật {formatDay(collection.updatedAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PreviewBoundary>
  );
}

/** /profile/billing: plan, payment methods and invoices. TODO(preview-data): needs a subscriptions + invoices service. */
export function TravelerBillingScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.travelerBilling} title="thanh toán và hoá đơn">
      {(billing) => (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <Section title="Hoá đơn gần đây">
            <DataTable head={["Số hoá đơn", "Nội dung", "Ngày", "Số tiền", "Trạng thái"]}>
              {billing.invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className={`${cell} font-mono text-xs`}>{invoice.number}</td>
                  <td className={cell}>{invoice.description}</td>
                  <td className={`${cell} tabular-nums`}>{formatDay(invoice.issuedAt)}</td>
                  <td className={`${cell} tabular-nums`}>{formatMoney(invoice.amount, invoice.currency)}</td>
                  <td className={cell}><StatusPill status={invoice.status} /></td>
                </tr>
              ))}
            </DataTable>
          </Section>
          <div className="space-y-5">
            <Section title="Gói hiện tại">
              <p className="text-2xl">{billing.plan.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{billing.plan.price === 0 ? "Miễn phí" : formatMoney(billing.plan.price, billing.plan.currency)}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {billing.plan.features.map((feature) => <li key={feature} className="flex gap-2"><span aria-hidden="true" className="text-primary-ink">•</span>{feature}</li>)}
              </ul>
            </Section>
            <Section title="Phương thức thanh toán">
              <ul className="space-y-3">
                {billing.paymentMethods.map((method) => (
                  <li key={method.id} className="flex items-center gap-3 rounded-xl border p-3 text-sm">
                    <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary-ink">{method.last4 ? <CreditCard className="size-4" aria-hidden="true" /> : <Landmark className="size-4" aria-hidden="true" />}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{method.label}</span>{method.expires && <span className="text-xs text-muted-foreground">Hết hạn {method.expires}</span>}</span>
                    {method.isDefault && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">Mặc định</span>}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>
      )}
    </PreviewBoundary>
  );
}
