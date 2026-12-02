"use client";

import RouteFailure from "@/components/ui/RouteFailure";

export default function RootError(props: { error: Error & { digest?: string }; retry?: () => void; reset?: () => void }) {
  return <RouteFailure {...props} />;
}
