"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BottomNav, MobileBar } from "./MobileNav";
import SidebarContent from "./SidebarContent";
import { shellConfigs, shellSkins, type ShellUser, type ShellVariant } from "./shell-skins";

export type { ShellVariant } from "./shell-skins";

interface AppShellProps {
  variant: ShellVariant;
  user?: ShellUser;
  children: ReactNode;
}

/**
 * One responsive shell for traveler, partner and admin.
 * - lg and up: a floating glass sidebar (white for traveler/partner, slate console for admin) beside the page.
 * - below lg: slim top bar with a drawer; below md also a bottom tab bar.
 * Nothing here depends on a fixed viewport width or height.
 */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="app-ambient min-h-dvh text-foreground">
      <div className="app-ambient-blobs" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Bỏ qua đến nội dung chính
      </a>

      <MobileBar variant={variant} onOpen={() => setDrawerOpen(true)} />

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          className={`w-[min(20rem,88vw)] gap-0 p-4 pb-safe ${variant === "admin" ? "border-slate-800 bg-slate-900 text-slate-200" : ""}`}
        >
          <SheetTitle className="sr-only">Điều hướng {config.area.toLowerCase()}</SheetTitle>
          <SheetDescription className="sr-only">Tất cả trang của {config.area.toLowerCase()}</SheetDescription>
          <SidebarContent variant={variant} user={user} onNavigate={() => setDrawerOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="mx-auto flex w-full max-w-[var(--content-max)] gap-5 lg:p-5">
        <aside className="hidden w-[var(--sidebar-w)] shrink-0 lg:block">
          <div className={`sticky top-5 h-[calc(100dvh-2.5rem)] p-4 ${skin.panel}`}>
            <SidebarContent variant={variant} user={user} />
          </div>
        </aside>

        <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col pb-24 outline-none md:pb-10 lg:pb-0">
          {children}
        </main>
      </div>

      {config.action && (
        <Button
          asChild
          size="lg"
          aria-label={config.action.label}
          className="fixed right-[var(--space-page)] bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 size-12 rounded-full p-0 shadow-float md:bottom-6 lg:hidden"
        >
          <Link href={config.action.href}>
            <Plus aria-hidden="true" />
          </Link>
        </Button>
      )}

      <BottomNav variant={variant} onMore={() => setDrawerOpen(true)} />
    </div>
  );
}
