"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Compass, LogOut, Menu, Moon, MoreHorizontal, Plus, Sun } from "lucide-react";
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
import { adminShell, currentItem, partnerShell, travelerShell, type ShellConfig } from "./nav-config";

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
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Compass className="size-5" aria-hidden="true" />
      </span>
      <span className="grid min-w-0 leading-tight">
        <span className="truncate text-sm font-semibold">Tripz</span>
        <span className="truncate text-xs text-muted-foreground">{config.area}</span>
      </span>
    </Link>
  );
}

/** Grouped navigation. Only the longest matching item is selected, so nested routes never highlight two entries. */
function NavList({ config, pathname, onNavigate }: { config: ShellConfig; pathname: string; onNavigate?: () => void }) {
  const selected = currentItem(pathname, config);

  return (
    <nav aria-label={`Điều hướng ${config.area.toLowerCase()}`} className="flex flex-col gap-1">
      {config.groups.map((group, index) => (
        <div key={group.label} role="group" aria-label={group.label} className="flex flex-col gap-0.5">
          <p
            className={`px-3 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground ${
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
                className={`flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "bg-primary-soft font-semibold text-primary-soft-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                    active ? "bg-primary text-primary-foreground" : "bg-secondary"
                  }`}
                >
                  <item.icon className="size-4" aria-hidden="true" />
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

function ThemeToggle() {
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("tripz-theme", next ? "dark" : "light");
    } catch {
      /* storage may be unavailable (private mode); the theme still applies for this visit */
    }
  }, []);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-10 text-muted-foreground"
      aria-label="Đổi giao diện sáng/tối"
      onClick={toggle}
    >
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </Button>
  );
}

function AccountMenu({ user }: { user?: ShellUser }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu tài khoản"
          className="flex min-h-10 items-center gap-2 rounded-xl px-1.5 text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent sm:px-2"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials(user?.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate text-muted-foreground md:inline">{user?.email ?? "Tài khoản"}</span>
          <ChevronDown className="hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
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

function TopBar({ config, user, onOpenNav }: { config: ShellConfig; user?: ShellUser; onOpenNav: () => void }) {
  const pathname = usePathname() || "";
  const page = currentItem(pathname, config);

  return (
    <header className="sticky top-0 z-30 flex h-nav items-center gap-2 border-b bg-background/85 px-3 pt-safe backdrop-blur-md sm:gap-3 sm:px-5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-10 shrink-0 lg:hidden"
        aria-label="Mở điều hướng"
        onClick={onOpenNav}
      >
        <Menu aria-hidden="true" />
      </Button>

      <div className="hidden min-w-0 shrink-0 lg:block lg:w-[calc(var(--sidebar-w)-1.25rem)]">
        <Brand config={config} />
      </div>

      <nav aria-label="Vị trí hiện tại" className="min-w-0 flex-1 text-sm">
        <ol className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
          <li className="hidden shrink-0 sm:block">{config.rootLabel}</li>
          {page && (
            <>
              <li aria-hidden="true" className="hidden shrink-0 sm:block">/</li>
              <li aria-current="page" className="truncate font-medium text-foreground">{page.label}</li>
            </>
          )}
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-1">
        {config.action && (
          <Button asChild size="sm" className="h-10 rounded-xl">
            <Link href={config.action.href} aria-label={config.action.label}>
              <Plus aria-hidden="true" />
              <span className="hidden sm:inline">{config.action.label}</span>
            </Link>
          </Button>
        )}
        <ThemeToggle />
        <AccountMenu user={user} />
      </div>
    </header>
  );
}

/** Bottom tab bar for phones and small tablets: the first four destinations plus a "more" drawer. */
function BottomNav({ config, onMore }: { config: ShellConfig; onMore: () => void }) {
  const pathname = usePathname() || "";
  const items = config.groups.flatMap((group) => group.items);
  const selected = currentItem(pathname, config);
  const shown = items.slice(0, 4);

  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-safe backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {shown.map((item) => {
          const active = selected?.href === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium ${
                  active ? "text-primary-ink" : "text-muted-foreground"
                }`}
              >
                <item.icon className="size-5" aria-hidden="true" />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onMore}
            className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium text-muted-foreground"
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
            <span>Thêm</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/**
 * One responsive shell for traveler, partner and admin.
 * - lg and up: sticky top bar + sticky sidebar column + scrolling content.
 * - below lg: top bar, drawer navigation and a bottom tab bar.
 * Nothing here depends on a fixed viewport width or height.
 */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = configs[variant];
  const pathname = usePathname() || "";
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Bỏ qua đến nội dung chính
      </a>
      <TopBar config={config} user={user} onOpenNav={() => setNavOpen(true)} />

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-[min(20rem,88vw)] gap-0 p-3">
          <SheetTitle className="sr-only">Điều hướng {config.area.toLowerCase()}</SheetTitle>
          <SheetDescription className="sr-only">Danh sách trang của {config.area.toLowerCase()}</SheetDescription>
          <div className="mb-3">
            <Brand config={config} onNavigate={() => setNavOpen(false)} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <NavList config={config} pathname={pathname} onNavigate={() => setNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="lg:grid lg:grid-cols-[var(--sidebar-w)_minmax(0,1fr)]">
        <aside
          aria-label="Thanh bên"
          className="sticky top-nav hidden h-[calc(100dvh-var(--nav-h))] overflow-y-auto p-3 lg:block"
        >
          <div className="surface p-2">
            <NavList config={config} pathname={pathname} />
          </div>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-w-0 flex-col pb-20 outline-none lg:pb-0"
        >
          {children}
        </main>
      </div>

      <BottomNav config={config} onMore={() => setNavOpen(true)} />
    </div>
  );
}
