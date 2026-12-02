import React from "react";
import LandingTopBar from "@/features/community/components/landing/LandingTopBar";
import LandingFooter from "@/features/community/components/landing/LandingFooter";
import { serif, inter } from "@/lib/editorial-fonts";
import { getViewer } from "@/lib/api/gateway-server";
import { homePathForRole } from "@/lib/auth/route-protection";


// The home route owns its page; other public routes keep the shared Navbar from the (public) layout.
export default async function HomeLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  return (
    <div className={`editorial ${serif.variable} ${inter.variable} bg-grain app-ambient relative flex min-h-screen flex-col`}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Bỏ qua đến nội dung chính</a>
      <LandingTopBar
        signedIn={viewer.status === "signed-in"}
        homeHref={viewer.status === "signed-in" ? homePathForRole(viewer.user.platformRole) : undefined}
      />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}
