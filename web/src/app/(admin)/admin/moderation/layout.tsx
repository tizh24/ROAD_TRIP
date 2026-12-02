import React from "react";
import AppShell from "@/components/shell/AppShell";
import { hasCapability, requireCapability } from "@/lib/auth/authorization";

/**
 * Moderation is the one admin page a MODERATOR may open. Admins keep the full console shell;
 * moderators get a shell with only this page, so no other admin route is reachable from it.
 */
export default async function ModerationLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCapability("content.moderation.read", "/admin/moderation");
  const variant = hasCapability(user.platformRole, "admin.access") ? "admin" : "moderator";

  return (
    <AppShell variant={variant} user={user}>
      {children}
    </AppShell>
  );
}
