"use client";

import { useEffect, useState } from "react";
import { getAdminPartnerApplications } from "@/features/partner/api/partner";

/**
 * Number of partner applications waiting for review, for the admin sidebar badge.
 * Returns null while loading, when the request fails, or outside the admin shell, so the badge falls back to its static tag.
 */
export function useAdminPendingCount(enabled: boolean) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getAdminPartnerApplications("PENDING")
      .then((applications) => {
        if (active) setCount(applications.length);
      })
      .catch(() => {
        if (active) setCount(null);
      });
    return () => {
      active = false;
    };
  }, [enabled]);

  return count;
}
