"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getBillingOrder, listBillingOrders, type OrderRecord } from "@/features/billing/api/billing";
import Checkout, { type Method } from "./payment/Checkout";
import OrderList from "./payment/OrderList";
import PaymentSuccess from "./payment/PaymentSuccess";

function PaymentSkeleton() {
  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0" aria-busy="true" aria-label="Đang tải">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-24 rounded-2xl" />
    </div>
  );
}

function PaymentContent() {
  const orderId = useSearchParams().get("orderId");
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [method, setMethod] = useState<Method>("VIETQR");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      if (orderId) setOrder(await getBillingOrder(orderId));
      else setOrders([...(await listBillingOrders())]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải thông tin đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  if (loading) return <PaymentSkeleton />;
  if (!orderId || !order) return <OrderList orders={orders} error={error} />;
  if (order.status === "COMPLETED") return <PaymentSuccess order={order} method={method} />;
  return <Checkout order={order} method={method} onMethod={setMethod} />;
}

/** /payment: order list, checkout for one pending order, or the receipt for a paid one. */
export default function PaymentView() {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentContent />
    </Suspense>
  );
}
