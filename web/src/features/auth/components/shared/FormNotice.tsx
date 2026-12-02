"use client";

import { useEffect } from "react";
import { notify } from "@/lib/notify";

/**
 * Shows the result of a form action as a toast and renders nothing. Forms never print their own red box:
 * `error` becomes an error toast, `message` a success toast. A fixed id keeps repeated submits from stacking.
 */
export default function FormNotice({ error, message, id = "form-notice" }: { error?: string | null; message?: string | null; id?: string }) {
  useEffect(() => {
    if (error) notify.error(error, { id });
  }, [error, id]);
  useEffect(() => {
    if (message) notify.success(message, { id });
  }, [message, id]);
  return null;
}
