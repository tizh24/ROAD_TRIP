"use client";

import { CloudOff, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { friendly } from "@/lib/notify";

/**
 * What a panel shows when its data did not load: a calm paper block with a retry, never red text.
 * `error` may be any message from the loader; only readable Vietnamese is shown, otherwise the default wording.
 */
export default function LoadError({
  title = "Chưa tải được nội dung",
  error,
  onRetry,
  className = "mt-6",
}: {
  title?: string;
  error?: unknown;
  onRetry: () => void;
  className?: string;
}) {
  const description = friendly(error, "Kết nối đang gián đoạn. Dữ liệu của bạn vẫn an toàn, hãy thử tải lại.");
  return (
    <section role="status" className={`glass flex flex-col items-center px-6 py-12 text-center ${className}`}>
      <span className="grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <CloudOff className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-serif text-xl">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      <Button type="button" variant="outline" className="mt-5 min-h-11" onClick={onRetry}>
        <RefreshCw aria-hidden="true" />
        Thử lại
      </Button>
    </section>
  );
}
