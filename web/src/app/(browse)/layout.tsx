import React from "react";
import AppShell from "@/components/shell/AppShell";
import { EmbeddedProvider } from "@/components/shell/BrowseFrame";
import LandingTopBar from "@/features/community/components/landing/LandingTopBar";
import LandingFooter from "@/features/community/components/landing/LandingFooter";
import { editorialFonts } from "@/lib/editorial-fonts";
import { getViewer } from "@/lib/api/gateway-server";

/**
 * Explore and Community are public pages with one content and two frames:
 * - signed in: inside the app shell (sidebar + top bar), so moving between Dashboard, Trips, Explore and Community never leaves the app;
 * - visitor: the landing frame (top bar, footer).
 */
export default async function BrowseLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  if (viewer.status === "signed-in") {
    return (
      <AppShell variant="traveler" user={viewer.user}>
        <EmbeddedProvider>{children}</EmbeddedProvider>
      </AppShell>
    );
  }

  return (
    <div className={`editorial ${editorialFonts} bg-grain app-ambient relative flex min-h-screen flex-col`}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Bỏ qua đến nội dung chính</a>
      <LandingTopBar signedIn={false} />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}
