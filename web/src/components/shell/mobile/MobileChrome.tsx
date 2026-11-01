"use client";

/*
 * Adapted from TREK client/src/mobile/MobileShell.tsx and
 * client/src/mobile/components/MBottomNav.tsx (AGPL-3.0-only),
 * commit a0943f8226269bc192c1cda992fbac33333337a1.
 * Modified for Tripz: Next navigation, nav-config and Radix Sheet; no TREK
 * assets, tokens or stores are used.
 */

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  adminShell,
  currentItem,
  isActive,
  partnerShell,
  travelerShell,
  type NavItem,
  type ShellConfig,
} from "../nav-config";

export type MobileChromeVariant = "traveler" | "partner" | "admin";

const configs: Record<MobileChromeVariant, ShellConfig> = {
  traveler: travelerShell,
  partner: partnerShell,
  admin: adminShell,
};

/** The dock shows at most this many items; the rest live in the "Thêm" sheet. */
const DOCK_LIMIT = 4;

interface MobileChromeProps {
  variant: MobileChromeVariant;
  children: ReactNode;
  className?: string;
}

const touchTarget = "inline-flex min-h-11 min-w-11 items-center justify-center";
const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function DockLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        touchTarget,
        focusRing,
        "flex-1 flex-col gap-0.5 rounded-md px-1 text-[11px] font-medium",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
      <span className="max-w-full truncate">{item.label}</span>
    </Link>
  );
}

/**
 * Phone chrome: a top bar with the current page title and a bottom dock.
 * Renders only below the md breakpoint (CSS), so it never depends on a
 * client-side viewport check and cannot cause a hydration flash.
 */
export function MobileChrome({ variant, children, className }: MobileChromeProps) {
  const pathname = usePathname() ?? "";
  const config = configs[variant];
  const items = config.groups.flatMap((group) => group.items);
  const dockItems = items.slice(0, DOCK_LIMIT);
  const overflow = items.slice(DOCK_LIMIT);
  const moreActive = overflow.some((item) => isActive(pathname, item));
  const title = currentItem(pathname, config)?.label ?? config.rootLabel;

  return (
    <div className={cn("flex min-h-dvh flex-col md:hidden", className)}>
      <header className="sticky top-0 z-40 flex min-h-14 items-center gap-2 border-b bg-background px-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{config.area}</p>
          <p className="truncate text-base font-semibold">{title}</p>
        </div>
        {config.action ? (
          <Link
            href={config.action.href}
            className={cn(
              touchTarget,
              focusRing,
              "rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground",
            )}
          >
            {config.action.label}
          </Link>
        ) : null}
      </header>

      <main id="main-content" className="flex-1 pb-20">
        {children}
      </main>

      <nav
        aria-label={`Điều hướng ${config.area}`}
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t bg-background px-2 pb-[env(safe-area-inset-bottom)]"
      >
        {dockItems.map((item) => (
          <DockLink key={item.href} item={item} active={isActive(pathname, item)} />
        ))}
        {overflow.length > 0 ? (
          <Sheet>
            <SheetTrigger
              className={cn(
                touchTarget,
                focusRing,
                "flex-1 flex-col gap-0.5 rounded-md px-1 text-[11px] font-medium",
                moreActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <Menu className="size-5" aria-hidden="true" />
              <span>Thêm</span>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[80dvh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
              <SheetHeader>
                <SheetTitle>Thêm</SheetTitle>
                <SheetDescription className="sr-only">
                  Các mục điều hướng khác của {config.area}
                </SheetDescription>
              </SheetHeader>
              <ul className="flex flex-col px-2 pb-4">
                {overflow.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <SheetClose asChild>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            focusRing,
                            "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm",
                            active ? "font-semibold text-foreground" : "text-muted-foreground",
                          )}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                          {item.label}
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
            </SheetContent>
          </Sheet>
        ) : null}
      </nav>
    </div>
  );
}
