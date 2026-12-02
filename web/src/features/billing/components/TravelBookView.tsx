"use client";
import { notify } from "@/lib/notify";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createBillingOrder, getOrCreateTravelBook, updateTravelBook, type TravelBookRecord } from "@/features/billing/api/billing";
import BookCoverPreview from "./travel-book/BookCoverPreview";
import { formatPricing, type BookFormat } from "./travel-book/book-pricing";
import CoverFields from "./travel-book/CoverFields";
import FormatPicker from "./travel-book/FormatPicker";
import OrderBar from "./travel-book/OrderBar";
import ShippingFields, { type Shipping } from "./travel-book/ShippingFields";

/** /travel-book/[id]: customise the book, pick a format and create the billing order. */
export default function TravelBookView({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [book, setBook] = useState<TravelBookRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [format, setFormat] = useState<BookFormat>("HARDCOVER");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState("");
  const [shipping, setShipping] = useState<Shipping>({ recipientName: "", phone: "", address: "", city: "Hà Nội" });
  const [ordering, setOrdering] = useState(false);

  const loadBook = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      const data = await getOrCreateTravelBook(tripId);
      setBook(data);
      setTitle(data.title || "");
      setSubtitle(data.subtitle || "");
      setFormat(data.format || "HARDCOVER");
      setCoverPhotoUrl(data.coverPhotoUrl || "");
      if (data.shippingAddress) {
        setShipping({
          recipientName: data.shippingAddress.recipientName || "",
          phone: data.shippingAddress.phone || "",
          address: data.shippingAddress.address || "",
          city: data.shippingAddress.city || "Hà Nội",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải thông tin Travel Book.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadBook(), 0);
    return () => window.clearTimeout(timer);
  }, [loadBook]);

  const handleOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!book) return;

    if (format !== "DIGITAL_PDF" && (!shipping.recipientName.trim() || !shipping.phone.trim() || !shipping.address.trim())) {
      notify.error("Vui lòng nhập đầy đủ thông tin giao nhận sách.");
      return;
    }

    try {
      setOrdering(true);
      await updateTravelBook(book.id, {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        format,
        coverPhotoUrl: coverPhotoUrl.trim() || null,
        shippingAddress: {
          recipientName: shipping.recipientName.trim(),
          phone: shipping.phone.trim(),
          address: shipping.address.trim(),
          city: shipping.city,
        },
      });

      const order = await createBillingOrder({
        itemType: "TRAVEL_BOOK",
        itemId: book.id,
        title: `Travel Book: ${title.trim()}`,
        amount: formatPricing[format].price,
        tripId: book.tripId,
        metadata: { format, pageCount: book.pageCount, recipientName: shipping.recipientName },
      });

      notify.success("Đã tạo đơn đặt sách. Hãy hoàn tất thanh toán.");
      router.push(`/payment?orderId=${order.id}`);
    } catch (err) {
      notify.error("Không thể tạo đơn đặt sách.", { cause: err });
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0" aria-busy="true" aria-label="Đang tải">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="aspect-[3/4] rounded-2xl lg:col-span-5" />
          <Skeleton className="h-96 rounded-2xl lg:col-span-7" />
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="glass mx-auto my-16 w-[min(28rem,calc(100%-2rem))] p-8 text-center">
        <h2 className="text-title">Không thể mở Travel Book</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error || "Hành trình chưa có kỷ niệm để tạo sách."}</p>
        <Button type="button" className="mt-6" onClick={() => router.back()}>
          Quay lại
        </Button>
      </div>
    );
  }

  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="glass flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-ink">Travel Book · In sách hành trình</p>
          <h1 className="text-title">In ấn kỷ niệm hành trình</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">Biến toàn bộ hình ảnh, toạ độ cung đường và nhật ký thành một cuốn sách ảnh cầm tay.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => router.back()} className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại kỷ niệm chuyến đi
          </button>
          {book.status !== "DRAFT" && (
            <p className="inline-flex items-center gap-2 rounded-lg border border-success/30 bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Trạng thái: Đã đặt in ({book.status})
            </p>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <BookCoverPreview format={format} title={title} subtitle={subtitle} coverPhotoUrl={coverPhotoUrl} pageCount={book.pageCount} />
        <form onSubmit={handleOrder} className="glass space-y-8 p-5 lg:col-span-7">
          <FormatPicker value={format} onChange={setFormat} />
          <CoverFields title={title} subtitle={subtitle} coverPhotoUrl={coverPhotoUrl} onTitle={setTitle} onSubtitle={setSubtitle} onCoverPhotoUrl={setCoverPhotoUrl} />
          {format !== "DIGITAL_PDF" && <ShippingFields value={shipping} onChange={setShipping} />}
          <OrderBar price={formatPricing[format].price} ordering={ordering} disabled={!title.trim()} />
        </form>
      </div>
    </div>
  );
}
