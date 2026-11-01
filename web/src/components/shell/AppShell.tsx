"use client";

/*
 * Provenance: layout and interaction patterns adapted from TREK (AGPL-3.0-only,
 * https://github.com/liketrek/TREK, commit a0943f8226269bc192c1cda992fbac33333337a1):
 *   client/src/components/Layout/PageShell.tsx  (fixed bar + content offset)
 *   client/src/components/Layout/PageSidebar.tsx (grouped card sidebar, active chip)
 *   client/src/components/Layout/Navbar.tsx      (compact top bar, account menu)
 * Rewritten for Next.js, Radix and Tripz nav-config; no TREK source text, router, store,
 * logo, name or asset is included. See web/PROVENANCE.json. This file is distributed under
 * the same AGPL-3.0-only terms for the adapted structure.
 */

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, CircleHelp, Compass, LogOut, Menu, Moon, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  adminShell,
  currentItem,
  partnerShell,
  travelerShell,
  type ShellConfig,
} from "./nav-config";

export type ShellVariant = "traveler" | "partner" | "admin";

const configs: Record<ShellVariant, ShellConfig> = {
  traveler: travelerShell,
  partner: partnerShell,
  admin: adminShell,
};

interface ShellUser {
  email?: string;
}

interface AppShellProps {
  variant: ShellVariant;
  user?: ShellUser;
  children: ReactNode;
}

function initials(email?: string) {
  const name = email?.split("@")[0] ?? "";
  return (name.slice(0, 2) || "T").toUpperCase();
}

function Brand({ config, onNavigate }: { config: ShellConfig; onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-text">
        <Compass className="size-4" aria-hidden="true" />
      </span>
      <span className="grid min-w-0 text-left leading-tight">
        <span className="truncate text-sm font-semibold text-content">Tripz</span>
        <span className="truncate text-xs text-content-muted">{config.area}</span>
      </span>
    </Link>
  );
}

/** Grouped navigation. The single selected item is the longest match, so nested routes never highlight two entries. */
function NavList({ config, pathname, onNavigate }: { config: ShellConfig; pathname: string; onNavigate?: () => void }) {
  const selected = currentItem(pathname, config);

  return (
    <nav aria-label={`Điều hướng ${config.area.toLowerCase()}`} className="flex flex-col gap-0.5">
      {config.groups.map((group, index) => (
        <div key={group.label} role="group" aria-label={group.label} className="flex flex-col gap-0.5">
          <p
            className={`px-2.5 pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-content-faint ${
              index === 0 ? "pt-1" : "pt-4"
            }`}
          >
            {group.label}
          </p>
          {group.items.map((item) => {
            const active = selected?.href === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`flex min-h-11 items-center gap-2.5 rounded-[0.6875rem] px-2 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring lg:min-h-9 ${
                  active
                    ? "bg-surface-card font-semibold text-content shadow-tz-card"
                    : "text-content-muted hover:bg-surface-hover hover:text-content"
                }`}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                    active ? "bg-brand text-brand-text" : "bg-surface-tertiary text-content-muted"
                  }`}
                >
                  <item.icon className="size-3.5" aria-hidden="true" />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function AccountMenu({ user }: { user?: ShellUser }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu tài khoản"
          className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-surface-hover lg:min-h-9"
        >
          <Avatar className="size-7">
            <AvatarFallback className="bg-brand text-xs font-semibold text-brand-text">
              {initials(user?.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate text-content-secondary sm:inline">{user?.email ?? "Tài khoản"}</span>
          <ChevronDown className="size-4 text-content-faint" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
          {user?.email ?? "Tài khoản"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form action="/auth/signout" method="post">
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full cursor-pointer">
              <LogOut aria-hidden="true" />
              Đăng xuất
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Desktop TREK navbar port: brand at left, a centred glass navigation pill and
 * utility/account controls at right. The Tripz route map replaces TREK's addons.
 */
function TopBar({ config, user, onOpenNav }: { config: ShellConfig; user?: ShellUser; onOpenNav: () => void }) {
  const pathname = usePathname() || "";
  const desktopItems = config.groups.flatMap((group) => group.items).slice(0, 5);

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-edge-faint bg-surface-elevated px-3 shadow-[0_1px_12px_rgba(0,0,0,.05)] backdrop-blur-xl sm:px-5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 shrink-0 lg:hidden"
        aria-label="Mở điều hướng"
        onClick={onOpenNav}
      >
        <Menu aria-hidden="true" />
      </Button>
      <div className="hidden min-w-0 flex-1 basis-0 lg:block">
        <Brand config={config} />
      </div>
      <nav aria-label="Điều hướng chính" className="hidden min-w-0 max-w-[52rem] flex-1 justify-center lg:flex">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-[0.875rem] border border-edge-faint bg-surface-tertiary/70 p-1 shadow-[inset_0_1px_rgba(255,255,255,.65)]">
          {desktopItems.map((item) => {
            const active = currentItem(pathname, config)?.href === item.href;
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex h-9 items-center gap-2 rounded-[0.625rem] px-3 text-sm font-medium whitespace-nowrap transition-colors ${active ? "bg-surface-card text-content shadow-tz-card" : "text-content-muted hover:text-content"}`}>
              <item.icon className="size-4" aria-hidden="true" /><span>{item.label}</span>
            </Link>;
          })}
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 basis-0 items-center justify-end gap-1.5">
      <Button type="button" variant="ghost" size="icon" className="hidden size-9 text-content-muted lg:inline-flex" aria-label="Trợ giúp" title="Trợ giúp"><CircleHelp aria-hidden="true" /></Button>
      <Button type="button" variant="ghost" size="icon" className="hidden size-9 text-content-muted lg:inline-flex" aria-label="Đổi giao diện" title="Đổi giao diện"><Moon aria-hidden="true" /></Button>
      <Button type="button" variant="ghost" size="icon" className="hidden size-9 text-content-muted lg:inline-flex" aria-label="Thông báo" title="Thông báo"><Bell aria-hidden="true" /></Button>
      {config.action && (
        <Button asChild size="sm" className="min-h-11 shrink-0 rounded-xl lg:min-h-9">
          <Link href={config.action.href}>
            <Plus aria-hidden="true" />
            <span className="hidden sm:inline">{config.action.label}</span>
            <span className="sr-only sm:hidden">{config.action.label}</span>
          </Link>
        </Button>
      )}
      <AccountMenu user={user} />
      </div>
    </header>
  );
}

/** One desktop shell for traveler, partner and admin: fixed top bar, persistent grouped sidebar from lg, drawer below it. */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = configs[variant];
  const pathname = usePathname() || "";
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface-secondary text-content">
      <a href="#main-content" className="skip-link">Bỏ qua đến nội dung chính</a>
      <TopBar config={config} user={user} onOpenNav={() => setNavOpen(true)} />

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-72 gap-0 bg-surface-secondary p-3">
          <SheetTitle className="sr-only">Điều hướng {config.area.toLowerCase()}</SheetTitle>
          <SheetDescription className="sr-only">Danh sách trang của {config.area.toLowerCase()}</SheetDescription>
          <div className="mb-3">
            <Brand config={config} onNavigate={() => setNavOpen(false)} />
          </div>
          <div className="overflow-y-auto">
            <NavList config={config} pathname={pathname} onNavigate={() => setNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="pt-14">
        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-h-[calc(100vh-3.5rem)] min-w-0 flex-1 flex-col bg-surface-secondary outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
