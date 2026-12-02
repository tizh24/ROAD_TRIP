"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { currentItem } from "./nav-config";
import { shellConfigs, type ShellVariant } from "./shell-skins";

/**
 * Desktop top bar, kept thin (48px):
 * - breadcrumb only on pages below a section (e.g. Trips > detail); top-level pages already show their own title;
 * - search is an icon that opens a field (click, or Ctrl/Cmd+K) and sends the query to Explore;
 * - the divider and blur appear only once the page has scrolled, so at the top it does not read as a separate band.
 */
export default function TopBar({ variant }: { variant: ShellVariant }) {
  const config = shellConfigs[variant];
  const pathname = usePathname() || "";
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const page = currentItem(pathname, config);
  const home = config.groups[0]?.items[0];
  const nested = Boolean(page && pathname !== page.href && pathname.startsWith(`${page.href}/`));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function openSearch() {
    setOpen(true);
    requestAnimationFrame(() => input.current?.focus());
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (q) router.push(`/explore?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className={`sticky top-0 z-20 hidden h-12 shrink-0 border-b px-9 transition-[background-color,border-color] duration-200 lg:block ${scrolled ? "border-border bg-background/85 backdrop-blur-md" : "border-transparent bg-transparent"}`}>
      <div className="mx-auto flex h-full w-full max-w-[var(--content-max)] items-center justify-between gap-6">
        {nested && page ? (
          <nav aria-label="Vị trí hiện tại" className="min-w-0">
            <ol className="flex items-center gap-1.5 text-sm">
              <li>
                <Link href={home?.href ?? "/"} className="text-muted-foreground transition-colors hover:text-foreground">{config.rootLabel}</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="size-3.5 text-muted-foreground/60" /></li>
              <li>
                <Link href={page.href} className="text-muted-foreground transition-colors hover:text-foreground">{page.label}</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="size-3.5 text-muted-foreground/60" /></li>
              <li aria-current="page" className="truncate font-serif text-base text-foreground">Chi tiết</li>
            </ol>
          </nav>
        ) : (
          <span />
        )}

        <form role="search" onSubmit={submit} className="flex items-center">
          {open ? (
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                ref={input}
                type="search"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onBlur={() => { if (!query.trim()) setOpen(false); }}
                onKeyDown={(event) => { if (event.key === "Escape") { setQuery(""); setOpen(false); (event.target as HTMLInputElement).blur(); } }}
                placeholder="Tìm điểm đến, cung đường…"
                aria-label="Tìm điểm đến và cung đường"
                autoComplete="off"
                className="h-9 w-full rounded-full border bg-card/70 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-3 focus:ring-ring/30"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={openSearch}
              aria-label="Tìm kiếm (Ctrl+K)"
              title="Tìm kiếm (Ctrl+K)"
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Search className="size-4" aria-hidden="true" />
              <kbd className="hidden rounded border px-1.5 py-0.5 font-mono text-[0.625rem] xl:inline">Ctrl K</kbd>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
