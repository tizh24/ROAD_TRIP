"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { editorialFonts } from "@/lib/editorial-fonts";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BottomNav, MobileBar } from "./MobileNav";
import SidebarContent from "./SidebarContent";
import TopBar from "./TopBar";
import { shellConfigs, shellSkins, type ShellUser, type ShellVariant } from "./shell-skins";

export type { ShellVariant } from "./shell-skins";

interface AppShellProps {
  variant: ShellVariant;
  user?: ShellUser;
  children: ReactNode;
}

/**
 * One responsive shell for traveler, partner and admin.
 * - lg and up: an open-plane sidebar beside the working canvas.
 * - below lg: slim top bar with a drawer; below md also a bottom tab bar.
 * Nothing here depends on a fixed viewport width or height.
 */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const railTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Hover intent: open only after the pointer rests on the rail, close only after it has clearly left,
  // so sweeping the mouse across the edge never makes the page breathe.
  const scheduleRail = (open: boolean, delay: number) => {
    clearTimeout(railTimer.current);
    railTimer.current = setTimeout(() => setRailOpen(open), delay);
  };
  useEffect(() => () => clearTimeout(railTimer.current), []);
  // Dialogs, the drawer and toasts render under <body>, so the editorial look is scoped there too while the shell is mounted.
  useEffect(() => {
    const classes = ["editorial", ...editorialFonts.split(" ")];
    document.body.classList.add(...classes);
    return () => document.body.classList.remove(...classes);
  }, []);

  return (
    <div className={`editorial ${editorialFonts} app-ambient min-h-dvh text-foreground`}>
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

      <div className="flex w-full lg:min-h-dvh">
        {/* The aside itself grows on hover/focus, so the content column reflows along the sidebar's edge. */}
        <aside
          data-open={railOpen}
          onMouseEnter={() => scheduleRail(true, 180)}
          onMouseLeave={() => scheduleRail(false, 280)}
          onFocus={() => scheduleRail(true, 0)}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) scheduleRail(false, 120); }}
          className="group/rail hidden w-[var(--sidebar-w)] shrink-0 transition-[width] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)] will-change-[width] data-[open=true]:w-60 motion-reduce:transition-none lg:block"
        >
          <div className={`sticky top-0 h-dvh overflow-hidden border-r p-3 ${skin.panel}`}>
            <SidebarContent variant={variant} user={user} compact />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar variant={variant} />
          <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col pb-24 outline-none md:pb-10 lg:px-9 lg:py-6 lg:pb-8">
            <div className="mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col">{children}</div>
          </main>
        </div>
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
