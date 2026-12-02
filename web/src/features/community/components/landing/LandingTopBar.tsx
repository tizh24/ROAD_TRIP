"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { landingRoutes } from "./content";

const links = [
  ["#about", "Về Chúng Tôi"],
  ["#destinations", "Điểm Đến"],
  ["#experience", "Thử lịch trình"],
  ["/feed", "Cộng Đồng"],
] as const;

/** Fixed header from the design: blurs after 50px of scroll, fullscreen menu below md. */
export default function LandingTopBar({ signedIn, homeHref }: { signedIn: boolean; homeHref?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Section anchors live on the home page; from any other page they lead back to it.
  const onHome = usePathname() === "/";
  const anchor = (href: string) =>
    href.startsWith("#") ? (onHome ? href : `/${href}`) : href;
  const account = signedIn
    ? { href: homeHref ?? landingRoutes.dashboard, label: "Chuyến Đi Của Tôi" }
    : { href: landingRoutes.login, label: "Đăng Nhập" };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The mobile menu is a modal sheet: focus moves in, Tab stays inside (plus the toggle), Escape closes and hands focus back.
  useEffect(() => {
    if (!open) return;
    const items = () => [...(panelRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []), toggleRef.current].filter((el): el is HTMLElement => Boolean(el));
    items()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const list = items();
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${scrolled ? "bg-background/80 py-3 shadow-sm backdrop-blur-md" : "py-5"}`}
    >
      {/* Same container as the page sections, so the logo and buttons line up with the content on wide screens. */}
      <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center justify-between px-6 lg:px-16">
        <Link
          href="/"
          className="group z-50 flex items-center gap-2"
          onClick={(e) => {
            setOpen(false);
            if (window.location.pathname === "/") {
              e.preventDefault();
              window.history.replaceState(null, "", "/");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <span className="font-serif text-3xl font-bold tracking-tight text-brand-charcoal transition-colors group-hover:text-brand-orange">
            Tripz
            <span className="inline-block text-brand-orange transition-transform group-hover:translate-x-0.5">
              .
            </span>
          </span>
        </Link>

        <nav
          aria-label="Trang chủ"
          className="hidden items-center gap-10 text-sm font-medium tracking-wide text-brand-charcoal/80 md:flex"
        >
          {links.map(([href, label]) => (
            <a
              key={href}
              href={anchor(href)}
              className="py-1 transition-colors hover:text-brand-orange"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href={account.href}
            className="px-3 py-2 text-sm font-medium text-brand-charcoal transition-colors hover:text-brand-orange"
          >
            {account.label}
          </Link>
          <Link
            href={landingRoutes.plan}
            className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
          >
            <span>Tạo Hành Trình</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="z-50 grid size-11 place-items-center text-brand-charcoal md:hidden"
          aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>

        <div
          className={`fixed inset-0 z-40 flex flex-col justify-between bg-brand-offwhite p-8 transition-all duration-300 md:hidden ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Điều hướng"
          aria-hidden={!open}
        >
          <div className="flex flex-col gap-6 pt-20 font-serif text-2xl">
            {links.map(([href, label]) => (
              <a
                key={href}
                href={anchor(href)}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="border-b border-brand-border/40 pb-3"
              >
                {label}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-3 border-t border-brand-border pt-6">
            <Link
              href={account.href}
              tabIndex={open ? 0 : -1}
              className="w-full rounded-full border border-brand-charcoal/20 py-3 text-center text-sm font-medium"
            >
              {account.label}
            </Link>
            <Link
              href={landingRoutes.plan}
              tabIndex={open ? 0 : -1}
              className="w-full rounded-full bg-primary py-3 text-center text-sm font-medium text-white"
            >
              Tạo Hành Trình Mới
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
