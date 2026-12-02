"use client";

import { useEffect } from "react";
import { notify } from "./notify";

/**
 * Turns an `error` string held in component state into a toast, once per change.
 * Replaces the inline red `<p role="alert">`; clearing the error dismisses the toast.
 */
export function useErrorToast(
  error: string | null | undefined,
  id: string,
  action?: { label: string; onClick: () => void },
) {
  useEffect(() => {
    if (error) notify.error(error, { id, action });
    else notify.dismiss(id);
    // The action closes over fresh handlers each render; it only needs to be current when the error changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, id]);
}
