"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { currentItem } from "./nav-config";
import { shellConfigs, shellSkins, type ShellVariant } from "./shell-skins";

/** Slim top bar for phones and tablets: brand and the drawer trigger. */
export function MobileBar({ variant, onOpen }: { variant: ShellVariant; onOpen: () => void }) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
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
export function BottomNav({ variant, onMore }: { variant: ShellVariant; onMore: () => void }) {
  const config = shellConfigs[variant];
  const skin = shellSkins[variant];
  const pathname = usePathname() || "";
  const selected = currentItem(pathname, config);
  const shown = config.groups
    .filter((group) => !group.account)
    .flatMap((group) => group.items)
    .slice(0, 4);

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
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? skin.tabActive : ""}`}>
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMore} className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium text-muted-foreground">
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
