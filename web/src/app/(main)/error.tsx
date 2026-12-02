"use client";

import RouteFailure from "@/components/ui/RouteFailure";

/** A failure inside the shell keeps the sidebar; only the content area shows the problem. */
export default function SectionError(props: { error: Error & { digest?: string }; retry?: () => void; reset?: () => void }) {
  return <RouteFailure {...props} embedded homeHref="/dashboard" homeLabel="Về bảng điều khiển" />;
}
