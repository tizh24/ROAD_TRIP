"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Compass, LogOut, Moon, MoreHorizontal, Plus, Sun } from "lucide-react";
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
  type NavItem,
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

/** Main navigation = every group except the account group, which lives in the account menu. */
function splitNav(config: ShellConfig) {
  const main: NavItem[] = config.groups.filter((group) => !group.account).flatMap((group) => group.items);
  const account: NavItem[] = config.groups.filter((group) => group.account).flatMap((group) => group.items);
  return { main, account };
}

function Brand({ config }: { config: ShellConfig }) {
  return (
    <Link
      href="/"
      aria-label={`Tripz, ${config.area}`}
      className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-foreground text-background">
        <Compass className="size-5" aria-hidden="true" />
      </span>
      <span className="truncate text-lg font-bold tracking-tight">Tripz</span>
    </Link>
  );
}

/** The centred "pill" navigation. Icons only below lg except for the current page, so it never overflows. */
function PillNav({ config }: { config: ShellConfig }) {
  const pathname = usePathname() || "";
  const { main } = splitNav(config);
  const selected = currentItem(pathname, config);

  return (
    <nav aria-label={`Điều hướng ${config.area.toLowerCase()}`} className="hidden min-w-0 justify-center md:flex">
      <ul className="scroll-x flex max-w-full items-center gap-1 rounded-2xl border bg-secondary/70 p-1">
        {main.map((item) => {
          const active = selected?.href === item.href;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={`inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "bg-card text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className={active ? "inline" : "sr-only lg:not-sr-only"}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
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
      className="size-10 rounded-full text-muted-foreground"
      aria-label="Đổi giao diện sáng/tối"
      onClick={toggle}
    >
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </Button>
  );
}

function AccountMenu({ user, items }: { user?: ShellUser; items: NavItem[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu tài khoản"
          className="flex min-h-10 items-center gap-2 rounded-full py-1 pl-1 pr-1.5 text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent lg:pr-3"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-foreground text-xs font-semibold text-background">
              {initials(user?.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-36 truncate font-medium lg:inline">{user?.email?.split("@")[0] ?? "Tài khoản"}</span>
          <ChevronDown className="hidden size-4 text-muted-foreground lg:block" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60 rounded-2xl p-1.5">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
          {user?.email ?? "Tài khoản"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map((item) => (
          <DropdownMenuItem key={item.href} asChild className="min-h-10 rounded-xl">
            <Link href={item.href}>
              <item.icon aria-hidden="true" />
              {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
        {items.length > 0 && <DropdownMenuSeparator />}
        <form action="/auth/signout" method="post">
          <DropdownMenuItem asChild className="min-h-10 rounded-xl">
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

function TopBar({ config, user }: { config: ShellConfig; user?: ShellUser }) {
  const { account } = splitNav(config);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 pt-safe backdrop-blur-md">
      <div className="mx-auto grid h-nav w-full max-w-[var(--content-max)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-[var(--space-page)]">
        <Brand config={config} />
        <PillNav config={config} />
        <div className="col-start-3 flex items-center gap-1">
          <ThemeToggle />
          <AccountMenu user={user} items={account} />
        </div>
      </div>
    </header>
  );
}

/** Bottom tab bar for phones: the first four destinations plus a "more" sheet with everything. */
function BottomNav({ config, onMore }: { config: ShellConfig; onMore: () => void }) {
  const pathname = usePathname() || "";
  const { main } = splitNav(config);
  const selected = currentItem(pathname, config);
  const shown = main.slice(0, 4);

  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-safe backdrop-blur-md md:hidden"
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
                  active ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-brand-soft text-brand-ink" : ""}`}>
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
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
            <span className="grid h-7 w-12 place-items-center">
              <MoreHorizontal className="size-5" aria-hidden="true" />
            </span>
            <span>Thêm</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** Everything in the shell for phones: all destinations in one bottom sheet. */
function MoreSheet({ config, open, onOpenChange }: { config: ShellConfig; open: boolean; onOpenChange: (open: boolean) => void }) {
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0 rounded-t-3xl p-4 pb-safe">
        <SheetTitle className="mb-1">Điều hướng</SheetTitle>
        <SheetDescription className="sr-only">Tất cả trang của {config.area.toLowerCase()}</SheetDescription>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {config.groups.map((group) => (
            <div key={group.label} role="group" aria-label={group.label} className="py-2">
              <p className="eyebrow px-2 pb-2">{group.label}</p>
              <ul className="grid grid-cols-2 gap-2">
                {group.items.map((item) => {
                  const active = selected?.href === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => onOpenChange(false)}
                        className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3 text-sm font-medium ${
                          active ? "bg-brand-soft text-foreground" : "bg-card"
                        }`}
                      >
                        <item.icon className="size-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * One responsive shell for traveler, partner and admin.
 * - md and up: sticky top bar with a centred pill navigation and the account menu.
 * - below md: slim top bar, bottom tab bar and a "more" sheet.
 * Nothing here depends on a fixed viewport width or height.
 */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = configs[variant];
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Bỏ qua đến nội dung chính
      </a>
      <TopBar config={config} user={user} />
      <MoreSheet config={config} open={moreOpen} onOpenChange={setMoreOpen} />

      <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-col pb-24 outline-none md:pb-28">
        {children}
      </main>

      {config.action && (
        <Button
          asChild
          size="lg"
          aria-label={config.action.label}
          className="fixed right-[var(--space-page)] bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 size-12 rounded-full p-0 shadow-float sm:w-auto sm:px-5 md:bottom-6 [@media(max-height:32rem)]:w-12 [@media(max-height:32rem)]:px-0"
        >
          <Link href={config.action.href}>
            <Plus aria-hidden="true" />
            <span className="hidden sm:inline [@media(max-height:32rem)]:hidden">{config.action.label}</span>
          </Link>
        </Button>
      )}

      <BottomNav config={config} onMore={() => setMoreOpen(true)} />
    </div>
  );
}
