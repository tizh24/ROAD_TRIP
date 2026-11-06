"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Plus } from "lucide-react";
import { currentItem, type NavGroup, type NavItem } from "./nav-config";
import { initials, shellConfigs, shellCrossLinks, shellSkins, type ShellUser, type ShellVariant } from "./shell-skins";
import ThemeToggle from "./ThemeToggle";
import { useAdminPendingCount } from "./useAdminPendingCount";

function NavGroupList({ group, selectedHref, variant, onNavigate, pending }: { group: NavGroup; selectedHref?: string; variant: ShellVariant; onNavigate?: () => void; pending: number | null }) {
  const skin = shellSkins[variant];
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
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {(item.href === "/admin/partners" && pending !== null ? `${pending} chờ` : item.badge) && (
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[0.5625rem] ${
                  active ? "bg-white/20" : item.badge === "Live" || (item.href === "/admin/partners" && pending) ? "bg-primary/15 font-bold text-primary-ink" : "bg-muted text-muted-foreground"
                }`}
              >
                {item.href === "/admin/partners" && pending !== null ? `${pending} chờ` : item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

/** Brand, primary action, grouped navigation and the signed-in user card. Used by the rail and the drawer. */
export default function SidebarContent({ variant, user, onNavigate }: { variant: ShellVariant; user?: ShellUser; onNavigate?: () => void }) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);
  const cross = shellCrossLinks[variant];
  const pending = useAdminPendingCount(variant === "admin");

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
            <NavGroupList key={group.label} group={group} selectedHref={selected?.href} variant={variant} onNavigate={onNavigate} pending={pending} />
          ))}
        </nav>
      </div>

      <div className="space-y-2">
        {cross && (
          <Link href={cross.href} onClick={onNavigate} className={`flex min-h-10 items-center justify-between rounded-xl px-3 text-xs font-semibold transition-colors ${skin.crossLink}`}>
            <span>{cross.label}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
        <div className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${skin.footerCard}`}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${skin.avatar}`}>{initials(user?.email)}</span>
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
