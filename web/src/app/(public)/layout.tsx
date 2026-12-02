import React from "react";
import Navbar from "@/components/ui/Navbar";
import { getViewer } from "@/lib/api/gateway-server";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  return (
    <div className="app-ambient flex min-h-screen flex-col">
      <div className="app-ambient-blobs" aria-hidden="true" />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Bỏ qua đến nội dung chính</a>
      <Navbar user={viewer.status === "signed-in" ? viewer.user : undefined} />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        {children}
      </main>
    </div>
  );
}
