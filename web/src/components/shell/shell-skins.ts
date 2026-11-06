import { Building2, Compass, ShieldCheck } from "lucide-react";
import { adminShell, partnerShell, travelerShell, type ShellConfig } from "./nav-config";

export type ShellVariant = "traveler" | "partner" | "admin";

export const shellConfigs: Record<ShellVariant, ShellConfig> = {
  traveler: travelerShell,
  partner: partnerShell,
  admin: adminShell,
};

/**
 * Visual identity of each shell (workbench "Airy Breeze"):
 * traveler = white glass + sky, partner = white glass + emerald, admin = slate-900 console + sky.
 */
export const shellSkins = {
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
    tabActive: "bg-primary-soft text-primary-ink",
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
    tabActive: "bg-teal-soft text-teal",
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
    tabActive: "bg-primary-soft text-primary-ink",
  },
} as const;

export const shellCrossLinks: Record<ShellVariant, { label: string; href: string } | null> = {
  traveler: null,
  partner: { label: "Quay về khu khách đi đường", href: "/dashboard" },
  admin: { label: "Về khu khách đi đường", href: "/dashboard" },
};

export interface ShellUser {
  email?: string;
}

export function initials(email?: string) {
  const name = email?.split("@")[0] ?? "";
  return (name.slice(0, 2) || "T").toUpperCase();
}
