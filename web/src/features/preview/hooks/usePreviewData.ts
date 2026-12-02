"use client";

import { useCallback, useEffect, useState } from "react";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";

export type PreviewState<T> = { kind: "loading" } | { kind: "ready"; data: T } | { kind: "error"; message: string };

/** Loads one preview resource; `reload` retries after an error. TODO(preview-data): goes away with the real hooks. */
export function usePreviewData<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<PreviewState<T>>({ kind: "loading" });

  const reload = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      setState({ kind: "ready", data: await fetcher() });
    } catch (error) {
      const forbidden = error instanceof GatewayApiError && error.code === "FORBIDDEN";
      setState({ kind: "error", message: forbidden ? "Tài khoản của bạn chưa có quyền xem mục này." : "Chưa tải được dữ liệu lúc này. Hãy thử lại sau ít phút." });
    }
  }, [fetcher]);

  useEffect(() => {
    queueMicrotask(() => void reload());
  }, [reload]);

  return { state, reload };
}
