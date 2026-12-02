"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Plus } from "lucide-react";
import { currentItem, type NavGroup, type NavItem } from "./nav-config";
import { initials, shellConfigs, shellCrossLinks, shellSkins, type ShellUser, type ShellVariant } from "./shell-skins";
import ThemeToggle from "./ThemeToggle";
import { useAdminPendingCount } from "./useAdminPendingCount";

/**
 * In the compact rail only icons show; labels fade in when the rail (`group/rail`) is hovered or holds focus.
 * In the drawer (`compact` false) everything is always visible.
 */
const revealOnRail = "opacity-0 transition-opacity duration-200 ease-out group-data-[open=true]/rail:opacity-100 group-data-[open=true]/rail:delay-75";

function NavGroupList({ group, selectedHref, variant, onNavigate, pending, compact }: { group: NavGroup; selectedHref?: string; variant: ShellVariant; onNavigate?: () => void; pending: number | null; compact: boolean }) {
  const skin = shellSkins[variant];
  const reveal = compact ? revealOnRail : "";
  return (
    <div role="group" aria-label={group.label} className="space-y-1">
      {compact ? (
        <div aria-hidden="true" className="mx-3 mb-1 h-px bg-border group-data-[open=true]/rail:hidden" />
      ) : null}
      <p className={`whitespace-nowrap px-3 pb-0.5 font-mono text-[0.625rem] font-normal uppercase tracking-widest ${skin.groupLabel} ${compact ? "max-h-0 overflow-hidden opacity-0 transition-[max-height,opacity] duration-300 ease-out group-data-[open=true]/rail:max-h-6 group-data-[open=true]/rail:opacity-100 group-data-[open=true]/rail:delay-75" : ""}`}>{group.label}</p>
      {group.items.map((item: NavItem) => {
        const active = selectedHref === item.href;
        const badge = item.href === "/admin/partners" && pending !== null ? `${pending} chờ` : item.badge;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={compact ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`flex min-h-9 items-center gap-3 rounded-xl border px-3.5 py-1 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
              active ? skin.itemActive : skin.item
            }`}
          >
            <item.icon className={`size-[1.125rem] shrink-0 ${active ? skin.iconActive : "opacity-70"}`} aria-hidden="true" />
            <span className={`min-w-0 flex-1 truncate whitespace-nowrap ${reveal}`}>{item.label}</span>
            {badge && (
              <span
                className={`shrink-0 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[0.6875rem] ${reveal} ${
                  item.badge === "Live" || (item.href === "/admin/partners" && pending) ? "bg-primary/15 font-bold text-primary-ink" : "bg-muted text-muted-foreground"
                }`}
              >
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Brand, primary action, grouped navigation and the signed-in user card. Used by the rail and the drawer.
 * `compact` is the desktop rail: 4.5rem wide, expanding over the page on hover/focus (see AppShell).
 */
export default function SidebarContent({ variant, user, onNavigate, compact = false }: { variant: ShellVariant; user?: ShellUser; onNavigate?: () => void; compact?: boolean }) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);
  const cross = shellCrossLinks[variant];
  const pending = useAdminPendingCount(variant === "admin");
  const reveal = compact ? revealOnRail : "";

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-5">
      <div className="min-h-0 space-y-4 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={`Tripz, ${config.area}`}
          className="flex items-center gap-3 rounded-md px-1 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl font-serif text-xl font-bold ${skin.brandChip}`}>T</span>
          <span className={`min-w-0 whitespace-nowrap ${reveal}`}>
            <span className="block font-serif text-xl font-bold leading-none">Tripz<span className="text-primary">.</span></span>
            <span className={`font-mono text-[0.625rem] uppercase tracking-widest ${skin.eyebrow}`}>{config.area}</span>
          </span>
        </Link>

        {config.action && (
          <Link
            href={config.action.href}
            onClick={onNavigate}
            title={compact ? config.action.label : undefined}
            aria-label={config.action.label}
            className={`flex min-h-10 w-full items-center gap-3 rounded-full px-3.5 text-sm font-semibold transition-colors ${skin.action}`}
          >
            <Plus className="size-[1.125rem] shrink-0" aria-hidden="true" />
            <span className={`whitespace-nowrap ${reveal}`}>{config.action.label}</span>
          </Link>
        )}

        <nav aria-label={`Điều hướng ${config.area.toLowerCase()}`} className="space-y-3">
          {config.groups.map((group) => (
            <NavGroupList key={group.label} group={group} selectedHref={selected?.href} variant={variant} onNavigate={onNavigate} pending={pending} compact={compact} />
          ))}
        </nav>
      </div>

      <div className="space-y-2">
        {cross && (
          <Link
            href={cross.href}
            onClick={onNavigate}
            title={compact ? cross.label : undefined}
            className={`flex min-h-10 items-center justify-between rounded-md px-3.5 text-xs font-semibold transition-colors ${skin.crossLink}`}
          >
            <span className={`whitespace-nowrap ${reveal}`}>{cross.label}</span>
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
        )}
        <div className={`flex items-center justify-between gap-2 rounded-md border ${compact ? "p-1.5 group-data-[open=true]/rail:p-3" : "p-3"} ${skin.footerCard}`}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`grid size-9 shrink-0 place-items-center rounded-lg text-xs font-bold ${skin.avatar}`}>{initials(user?.email)}</span>
            <span className={`min-w-0 ${reveal}`}>
              <span className="block truncate text-xs font-bold">{user?.email?.split("@")[0] ?? "Tài khoản"}</span>
              <span className="block truncate text-[0.625rem] opacity-70">{config.area}</span>
            </span>
          </div>
          <div className={`flex shrink-0 items-center ${reveal}`}>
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
