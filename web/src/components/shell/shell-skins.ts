import { Building2, Compass, ShieldCheck } from "lucide-react";
import { adminShell, moderatorShell, partnerShell, travelerShell, type ShellConfig } from "./nav-config";

export type ShellVariant = "traveler" | "partner" | "admin" | "moderator";

export const shellConfigs: Record<ShellVariant, ShellConfig> = {
  traveler: travelerShell,
  partner: partnerShell,
  admin: adminShell,
  moderator: moderatorShell,
};

/**
 * Visual identity for the shared open-plane workspace. Route blue stays in data
 * and maps; navigation and actions use neutral ink to keep the work surface calm.
 */
export const shellSkins = {
  traveler: {
    BrandIcon: Compass,
    panel: "bg-background text-foreground border-border",
    brandChip: "bg-foreground text-background",
    eyebrow: "text-muted-foreground",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted/70 hover:text-foreground border-transparent",
    itemActive: "bg-primary-soft text-foreground border-transparent font-semibold relative before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-primary",
    iconActive: "text-primary-ink",
    action: "bg-primary text-primary-foreground hover:bg-primary/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-foreground text-background",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted",
    tabActive: "bg-primary-soft text-foreground",
  },
  partner: {
    BrandIcon: Building2,
    panel: "bg-background text-foreground border-border",
    brandChip: "bg-foreground text-background",
    eyebrow: "text-muted-foreground",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted/70 hover:text-foreground border-transparent",
    itemActive: "bg-primary-soft text-foreground border-transparent font-semibold relative before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-primary",
    iconActive: "text-primary-ink",
    action: "bg-primary text-primary-foreground hover:bg-primary/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-foreground text-background",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted",
    tabActive: "bg-primary-soft text-foreground",
  },
  admin: {
    BrandIcon: ShieldCheck,
    panel: "bg-background text-foreground border-border",
    brandChip: "bg-foreground text-background",
    eyebrow: "text-muted-foreground",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted hover:text-foreground border-transparent",
    itemActive: "bg-primary-soft text-foreground font-semibold border-transparent relative before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-primary",
    iconActive: "text-primary-ink",
    action: "bg-primary text-primary-foreground hover:bg-primary/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-foreground text-background",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted hover:text-foreground",
    tabActive: "bg-primary-soft text-foreground",
  },
  moderator: {
    BrandIcon: ShieldCheck,
    panel: "bg-background text-foreground border-border",
    brandChip: "bg-foreground text-background",
    eyebrow: "text-muted-foreground",
    groupLabel: "text-muted-foreground/80",
    item: "text-muted-foreground hover:bg-muted hover:text-foreground border-transparent",
    itemActive: "bg-primary-soft text-foreground font-semibold border-transparent relative before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-primary",
    iconActive: "text-primary-ink",
    action: "bg-primary text-primary-foreground hover:bg-primary/90",
    footerCard: "bg-muted/60 border-border/70",
    avatar: "bg-foreground text-background",
    crossLink: "bg-muted hover:bg-muted/70 text-foreground",
    iconBtn: "text-muted-foreground hover:bg-muted hover:text-foreground",
    tabActive: "bg-primary-soft text-foreground",
  },
} as const;

export const shellCrossLinks: Record<ShellVariant, { label: string; href: string } | null> = {
  traveler: null,
  partner: { label: "Quay về khu khách đi đường", href: "/dashboard" },
  admin: { label: "Về khu khách đi đường", href: "/dashboard" },
  moderator: { label: "Về khu khách đi đường", href: "/dashboard" },
};

export interface ShellUser {
  email?: string;
}

export function initials(email?: string) {
  const name = email?.split("@")[0] ?? "";
  return (name.slice(0, 2) || "T").toUpperCase();
}
