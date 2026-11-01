"use client";

import { useCallback, useEffect, useState } from "react";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { listTrips } from "@/features/trip-planning/api/trips";
import type { TripListItem } from "@/features/trip-planning/api/trip-model";

export type TripListState =
  | { kind: "loading" }
  | { kind: "content"; trips: readonly TripListItem[] }
  | { kind: "error"; message: string };

/** Loads the signed-in user's trips from the gateway; `reload` retries after an error. */
export function useTripList() {
  const [state, setState] = useState<TripListState>({ kind: "loading" });

  const reload = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      setState({ kind: "content", trips: await listTrips() });
    } catch (error) {
      setState({
        kind: "error",
        message: error instanceof GatewayApiError ? error.message : "Không thể tải các chuyến đi lúc này.",
      });
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void reload());
  }, [reload]);

  return { state, reload };
}
