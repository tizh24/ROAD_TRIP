"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Building2, Compass, LogOut, Menu, Moon, MoreHorizontal, Plus, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  adminShell,
  currentItem,
  partnerShell,
  travelerShell,
  type NavGroup,
  type NavItem,
  type ShellConfig,
} from "./nav-config";

export type ShellVariant = "traveler" | "partner" | "admin";

const configs: Record<ShellVariant, ShellConfig> = {
  traveler: travelerShell,
  partner: partnerShell,
  admin: adminShell,
};

/**
 * Visual identity of each shell (workbench "Airy Breeze"):
 * traveler = white glass + sky, partner = white glass + emerald, admin = slate-900 console + sky.
 */
const skins = {
  traveler: {
    BrandIcon: Compass,
    panel: "glass text-foreground",
    brandChip: "bg-primary text-primary-foreground",
    eyebrow: "text-primary-ink",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted/70 hover:text-foreground border-transparent",
    itemActive: "bg-primary-soft text-primary-ink border-primary/20 font-semibold shadow-xs",
    iconActive: "text-primary",
    action: "bg-primary text-primary-foreground hover:bg-primary/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-primary text-primary-foreground",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted",
  },
  partner: {
    BrandIcon: Building2,
    panel: "glass text-foreground border-teal/30",
    brandChip: "bg-teal text-teal-foreground",
    eyebrow: "text-teal",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted/70 hover:text-foreground border-transparent",
    itemActive: "bg-teal-soft text-teal border-teal/30 font-semibold",
    iconActive: "text-teal",
    action: "bg-teal text-teal-foreground hover:bg-teal/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-teal text-teal-foreground",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted",
  },
  admin: {
    BrandIcon: ShieldCheck,
    panel: "bg-slate-900 text-slate-200 border border-slate-800 rounded-2xl shadow-lg",
    brandChip: "bg-sky-500 text-white",
    eyebrow: "text-sky-400",
    groupLabel: "text-slate-500",
    item: "text-slate-400 hover:bg-slate-800 hover:text-white border-transparent",
    itemActive: "bg-sky-600 text-white font-semibold border-transparent shadow-xs",
    iconActive: "text-white",
    action: "bg-sky-500 text-white hover:bg-sky-400",
    footerCard: "bg-slate-800/70 border-slate-700",
    avatar: "bg-sky-500 text-white",
    crossLink: "bg-slate-800 hover:bg-slate-700 text-slate-200",
    iconBtn: "text-slate-400 hover:bg-slate-800 hover:text-white",
  },
} as const;

const crossLinks: Record<ShellVariant, { label: string; href: string } | null> = {
  traveler: null,
  partner: { label: "Quay về khu khách đi đường", href: "/dashboard" },
  admin: { label: "Về khu khách đi đường", href: "/dashboard" },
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

function ThemeToggle({ className }: { className: string }) {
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
    <button
      type="button"
      aria-label="Đổi giao diện sáng/tối"
      onClick={toggle}
      className={`grid size-9 shrink-0 place-items-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
    </button>
  );
}

function NavGroupList({
  group,
  selectedHref,
  variant,
  onNavigate,
}: {
  group: NavGroup;
  selectedHref?: string;
  variant: ShellVariant;
  onNavigate?: () => void;
}) {
  const skin = skins[variant];
  return (
    <div role="group" aria-label={group.label} className="space-y-1">
      <p className={`px-2.5 pb-1 text-[0.625rem] font-bold tracking-wider uppercase ${skin.groupLabel}`}>{group.label}</p>
      {group.items.map((item: NavItem) => {
        const active = selectedHref === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`flex min-h-10 items-center gap-2.5 rounded-xl border px-3 py-2 text-sm font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring ${
              active ? skin.itemActive : skin.item
            }`}
          >
            <item.icon className={`size-4 shrink-0 ${active ? skin.iconActive : "opacity-70"}`} aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

/** Brand, primary action, grouped navigation and the signed-in user card. Used by the rail and the drawer. */
function SidebarContent({
  variant,
  user,
  onNavigate,
}: {
  variant: ShellVariant;
  user?: ShellUser;
  onNavigate?: () => void;
}) {
  const config = configs[variant];
  const skin = skins[variant];
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);
  const cross = crossLinks[variant];

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-5">
      <div className="min-h-0 space-y-5 overflow-y-auto">
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={`Tripz, ${config.area}`}
          className="flex items-center gap-2.5 rounded-xl px-2 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl shadow-xs ${skin.brandChip}`}>
            <skin.BrandIcon className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm leading-none font-bold">Tripz</span>
            <span className={`text-[0.625rem] font-semibold ${skin.eyebrow}`}>{config.area}</span>
          </span>
        </Link>

        {config.action && (
          <Link
            href={config.action.href}
            onClick={onNavigate}
            className={`flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold shadow-xs transition-colors ${skin.action}`}
          >
            <Plus className="size-4" aria-hidden="true" />
            {config.action.label}
          </Link>
        )}

        <nav aria-label={`Điều hướng ${config.area.toLowerCase()}`} className="space-y-4">
          {config.groups.map((group) => (
            <NavGroupList key={group.label} group={group} selectedHref={selected?.href} variant={variant} onNavigate={onNavigate} />
          ))}
        </nav>
      </div>

      <div className="space-y-2">
        {cross && (
          <Link
            href={cross.href}
            onClick={onNavigate}
            className={`flex min-h-10 items-center justify-between rounded-xl px-3 text-xs font-semibold transition-colors ${skin.crossLink}`}
          >
            <span>{cross.label}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
        <div className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${skin.footerCard}`}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${skin.avatar}`}>
              {initials(user?.email)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold">{user?.email?.split("@")[0] ?? "Tài khoản"}</span>
              <span className="block truncate text-[0.625rem] opacity-70">{user?.email ?? config.area}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center">
            <ThemeToggle className={skin.iconBtn} />
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className={`grid size-9 place-items-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${skin.iconBtn}`}
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Slim top bar for phones and tablets: brand and the drawer trigger. */
function MobileBar({ variant, onOpen }: { variant: ShellVariant; onOpen: () => void }) {
  const config = configs[variant];
  const skin = skins[variant];
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 pt-safe backdrop-blur-md lg:hidden">
      <div className="flex h-nav items-center justify-between gap-3 px-[var(--space-page)]">
        <Link href="/" aria-label={`Tripz, ${config.area}`} className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className={`grid size-9 place-items-center rounded-xl ${skin.brandChip}`}>
            <skin.BrandIcon className="size-4" aria-hidden="true" />
          </span>
          <span className="text-base font-bold tracking-tight">Tripz</span>
        </Link>
        <Button type="button" variant="outline" size="icon" className="rounded-xl" aria-label="Mở menu điều hướng" onClick={onOpen}>
          <Menu aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}

/** Bottom tab bar for phones: the first four destinations plus a "more" button that opens the drawer. */
function BottomNav({ config, variant, onMore }: { config: ShellConfig; variant: ShellVariant; onMore: () => void }) {
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);
  const shown = config.groups
    .filter((group) => !group.account)
    .flatMap((group) => group.items)
    .slice(0, 4);
  const activeCls = variant === "partner" ? "bg-teal-soft text-teal" : "bg-primary-soft text-primary-ink";

  return (
    <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-safe backdrop-blur-md md:hidden">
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
                <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? activeCls : ""}`}>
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

/**
 * One responsive shell for traveler, partner and admin.
 * - lg and up: a floating glass sidebar (white for traveler/partner, slate console for admin) beside the page.
 * - below lg: slim top bar with a drawer; below md also a bottom tab bar.
 * Nothing here depends on a fixed viewport width or height.
 */
export default function AppShell({ variant, user, children }: AppShellProps) {
  const config = configs[variant];
  const skin = skins[variant];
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

      <BottomNav config={config} variant={variant} onMore={() => setDrawerOpen(true)} />
    </div>
  );
}
