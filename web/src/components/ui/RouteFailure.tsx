"use client";

import { useEffect } from "react";
import StatusPage, { StatusButton } from "./StatusPage";

type Props = { error: Error & { digest?: string }; retry?: () => void; reset?: () => void };

/**
 * Shared body of every `error.tsx`. `embedded` keeps the app shell around it (sidebar stays); the root one fills the screen.
 * `retry` re-fetches the segment (preferred); `reset` only re-renders it.
 */
export default function RouteFailure({ error, retry, reset, embedded = false, homeHref = "/", homeLabel = "Về trang chủ" }: Props & { embedded?: boolean; homeHref?: string; homeLabel?: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const again = retry ?? reset;
  return (
    <StatusPage
      tone="broken"
      kicker="Sự cố"
      title="Chuyến đi hơi trục trặc giữa đường"
      description="Trang này chưa hiển thị được. Dữ liệu của bạn vẫn an toàn, hãy thử tải lại hoặc quay về nơi quen thuộc."
      reference={error.digest}
      embedded={embedded}
    >
      {again ? <StatusButton onClick={again}>Thử lại</StatusButton> : null}
      <StatusButton href={homeHref} variant="outline">{homeLabel}</StatusButton>
    </StatusPage>
  );
}
