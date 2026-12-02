"use client";

import "./globals.css";
import StatusPage, { StatusButton } from "@/components/ui/StatusPage";
import { editorialFonts } from "@/lib/editorial-fonts";

/** Last resort when the root layout itself fails. Own document, so it carries the fonts and the editorial tokens itself. */
export default function GlobalError({ error, retry, reset }: { error: Error & { digest?: string }; retry?: () => void; reset?: () => void }) {
  const again = retry ?? reset;
  return (
    <html lang="vi" className="antialiased">
      <body className={`${editorialFonts} editorial bg-background text-foreground`}>
        <StatusPage
          tone="broken"
          kicker="Sự cố nghiêm trọng"
          title="Tripz tạm thời không mở được"
          description="Đã có lỗi khi tải ứng dụng. Hãy thử tải lại; nếu lỗi lặp lại, bạn vui lòng quay lại sau ít phút."
          reference={error.digest}
        >
          {again ? <StatusButton onClick={again}>Tải lại</StatusButton> : null}
          <StatusButton href="/" variant="outline">Về trang chủ</StatusButton>
        </StatusPage>
      </body>
    </html>
  );
}
