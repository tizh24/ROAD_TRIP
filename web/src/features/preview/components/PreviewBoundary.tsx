"use client";

import type { ReactNode } from "react";
import FeedbackState from "@/components/ui/FeedbackState";
import { Skeleton } from "@/components/ui/skeleton";
import { usePreviewData } from "../hooks/usePreviewData";

/** Small tag that tells people the numbers on screen are sample data. TODO(preview-data): remove with the fake API. */
export function SampleDataTag() {
  return (
    <span className="inline-flex w-fit items-center rounded-full border border-dashed border-border px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">
      Dữ liệu mẫu
    </span>
  );
}

/** Loading, error and content states for a preview resource, with the sample-data tag above the content. */
export default function PreviewBoundary<T>({ fetcher, title, children }: { fetcher: () => Promise<T>; title: string; children: (data: T) => ReactNode }) {
  const { state, reload } = usePreviewData(fetcher);

  if (state.kind === "loading") {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Đang tải">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  if (state.kind === "error") {
    return <FeedbackState kind="error" title={`Không tải được ${title}`} description={state.message} actionLabel="Thử lại" onAction={() => void reload()} />;
  }
  return (
    <div className="space-y-5">
      <SampleDataTag />
      {children(state.data)}
    </div>
  );
}
