# TREK → Tripz UI port: audit and ordered checklist

Audit only. No application code was changed.

- **TREK source:** `client/src`, v5.0.1, AGPL-3.0, commit `a0943f8226269bc192c1cda992fbac33333337a1`. React Router 7, Vite, Tailwind 3, Zustand.
- **Tripz target:** `web/src`, Next 16 App Router, Tailwind 4, Radix, Vietnamese strings hard-coded.
- **Existing Tripz admin/partner code:** admin panels are small (10 to 220 lines each). `features/partner/` holds only `api/`. Shell is `components/shell/AppShell.tsx` (228 lines).

## Findings that block everything else

1. **TREK has no partner surface.** Its role pages are `/admin` and the mobile `screens/admin/*`. Partner routes must be composed from TREK admin patterns. That is a derivation, not a direct port, so the faithful-port rule in `spec.md` cannot literally apply to partner.
2. **Two specs contradict each other.**
   - `docs/specs/tripz-ui-rebuild-spec.md` (modified, uncommitted): light theme only, taste-skill/shadcn palette, Inter, "Beam" login.
   - `docs/specs/trek-ui-port/spec.md` (untracked): TREK light/dark/system appearance, faithful TREK port.
   - Both claim the same surfaces. The owner must declare which supersedes the other.
3. **Spec vs trademark conflict.** `spec.md` asks for a pixel-faithful port. `TRADEMARKS.md` covers "trade dress… or designs"; a logo swap alone may not suffice. Written permission is a gating decision.
4. **Do not bring in TREK's CSS bundle.** `mobile.css` (401 lines) is scoped to `--m-*` tokens and `index.css` is 1,611 lines. Port only the tokens and structure a route uses.

## Ordered checklist

### 0. Gates and decisions
- [ ] 0.1 Owner picks which spec wins (finding 2). Mark the loser superseded. Record in `trek-ui-port/spec.md` open decisions.
- [ ] 0.2 Obtain written TREK permission, or agree a "functional layout only" boundary covering trade dress. Until then ship no TREK-identical palette, logo, mascot, or `MDancingTrek` / `trek3d` assets. Rename `--trek*` tokens.
- [ ] 0.3 Decide the source-availability URL and whether the Tripz repo becomes public (open questions in `spec.md`).
- [ ] 0.4 Per `AGENTS.md` SDD: spec approval, then plan, then task list, before any code.

### 1. AGPL, provenance and trademark (before the first copied file)
- [ ] 1.1 Create `web/THIRD_PARTY_NOTICES.md` and `web/PROVENANCE.json`. Each record: TREK path, commit `a0943f82…`, Tripz target, modification note. Add the AGPL-3.0 license text to the web tree.
- [ ] 1.2 Add a file-header notice to every adapted file ("Adapted from TREK `<path>` (AGPL-3.0), modified for Tripz"). Add a CI script failing if a manifest-listed file lacks the header.
- [ ] 1.3 Add a visible source link in the `AppShell` and mobile shell footer, plus a route such as `/source` or `/legal/licenses`. It must point at the exact build SHA, exposed through a `web/Dockerfile` build arg and `next.config.ts` env.
- [ ] 1.4 Add an origin disclosure without any TREK logo. Per `TRADEMARKS.md` the word mark may only be used to describe origin truthfully.
- [ ] 1.5 Fonts/assets: TREK uses Poppins, MuseoModerno, Geist via `@fontsource` (OFL). Tripz keeps Inter. Never copy `client/public` icons, PWA icons, or `MDancingTrek`.
- [ ] 1.6 Add a brand-leak gate: grep for `TREK`, `trek`, `liketrek` and TREK asset hashes in `web/src` and `web/public`, excluding the notices and provenance files.
- [ ] 1.7 Confirm whether Tripz `server/` or `mobile/` import web code; if so the AGPL network clause reaches them. (Unverified.)

### 2. Shared foundation
TREK `components/Layout/PageShell.tsx` (42), `PageSidebar.tsx` (200), `Navbar.tsx`, `navItems.ts` (138) → Tripz `components/shell/AppShell.tsx`, `WorkspacePage.tsx`, `nav-config.ts`, `components/ui/sidebar.tsx`.
- [ ] 2.1 Port tokens from `theme/schemes.ts` and `applyAppearance.ts` into `app/globals.css` via Tailwind 4 `@theme` (only if 0.1 keeps dark mode).
- [ ] 2.2 Port the sidebar structure. Keep the `nav-config.ts` model (three shells: traveler, partner, admin).
- [ ] 2.3 Port `OfflineBanner`, `NewVersionNotice`, `InAppNotificationBell`, `MToastHost` only where Tripz has a data source. Use `sonner`. No fake bell.
- [ ] 2.4 Restyle `error.tsx`, `global-error.tsx`, `not-found.tsx`, `forbidden.tsx`, `unauthorized.tsx` via `ui/StatusPage.tsx`.

### 3. Mobile shell
TREK: `mobile/MobileShell.tsx`, `useIsPhone.ts`, `ViewportRoute` (`App.tsx:206`), `MBottomNav`, `MSheet`, `MGlassBar`, `MFab`, `MListRow`. Tripz: new `components/shell/mobile/`, `hooks/use-mobile.ts`, `ui/sheet.tsx`.
- [ ] 3.1 Build the mobile shell as a client component with its own bottom dock and top bar, using the existing `useIsMobile` breakpoint (`max-width: 767px`, matches TREK md).
- [ ] 3.2 Port `MSheet` focus/Escape logic from `modalFocus.ts` onto Radix `Sheet`; do not reimplement the overlay.
- [ ] 3.3 Choose the viewport-split strategy (risk R3).
- [ ] 3.4 Suppress the global dock under planner/road takeovers. TREK uses `useMatch('/trips/:id')`; use `usePathname` for `/planner/[id]` and `/road/[id]`.

### 4. Admin routes
TREK sources: `pages/AdminPage.tsx` (199), `pages/admin/AdminStatCard`, `AdminUsersTab`, `AdminSettingsTab`, `AdminUserModals`, `FoldSummary`, `AdminUpdateBanner`, `components/Admin/AuditLogPanel`, `PermissionsPanel`. Mobile: `mobile/screens/admin/MAdminUi.tsx`, `MAdminUsersSection`, `MAdminSheets`, `MAdminSettingsSection`.

| Tripz route | Target file | TREK source |
|---|---|---|
| `/admin`, `/admin/dashboard` | `features/admin/components/overview/OverviewPanel.tsx` | `AdminStatCard`, `AdminUpdateBanner` |
| `/admin/moderation` | `moderation/ModerationPanel.tsx` | `AuditLogPanel` (list + filter) |
| `/admin/partners` | `partners/AdminPartnersPanel.tsx` (220) | `AdminUsersTab` + `AdminUserModals` |
| `/admin/affiliates` | `affiliates/AdminAffiliatesPanel.tsx` | `AdminUsersTab` table pattern |
| `/admin/finance` | `finance/AdminFinancePanel.tsx` | `AdminStatCard`, `paddle/*` |
| `/admin/settings` | `settings/AdminSettingsPanel.tsx` (156) | `AdminSettingsTab`, `FoldSummary`, `PermissionsPanel` |

- [ ] 4.1 Start with `AdminStatCard`, table + toolbar, detail pane.
- [ ] 4.2 Migrate the hand-written modal in `AdminPartnersPanel` to `Dialog`/`Sheet`.
- [ ] 4.3 Keep `requireCapability` in `(admin)/admin/layout.tsx`; add no client-side role gates.
- [ ] 4.4 Phone: `MAdmin*` becomes a list-then-sheet composition per route.

### 5. Partner routes (derived; no TREK source)
Mark each file "derived from" the admin patterns in the provenance manifest.
- [ ] 5.1 `/partner`, `/partner/dashboard`: stat cards + queue (`AdminStatCard`, `AdminUpdateBanner`).
- [ ] 5.2 `/partner/listings`, `/partner/campaigns`, `/partner/reviews`: `AdminUsersTab` table + modal pattern.
- [ ] 5.3 `/partner/analytics`, `/partner/billing`: stat cards, `FoldSummary` sections, `SettingsPage` sections.
- [ ] 5.4 Create `features/partner/components/*` wired to `features/partner/api/partner.ts`.
- [ ] 5.5 Honest empty states for integrations without data; no invented numbers.
- [ ] 5.6 Migrate hand-written modals in `PartnerOverviewPanel` to `Dialog`/`Sheet`.

### 6. Other route groups on the mobile shell
Per `plan.md` 4.1 to 4.3. TREK sources: `LoginPage`, `DashboardPage` + `mobile/screens/dashboard/MDashboard`, `TripPlannerPage` + `MTripScreen`, `SettingsPage` + `MSettings`, `SharedTripPage`. Sequence after 3 to 5.

### 7. Quality and visual regression gates
Current state in `web/e2e/` (9 specs): `accessibility-responsive`, `bff-auth`, `guest-routes`, `journey-c`, `journeys-a-b`, `navigation-responsive`, `public-landing`, `slice-1-discovery-clone`, `viewport-matrix`. `viewport-matrix` covers public/auth only. No `toHaveScreenshot` snapshot exists. `npm test` is `node --test` on `.mjs` only (no component/DOM runner).

- [ ] 7.1 Add a Playwright screenshot project at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px with stubbed traveler/partner/admin sessions; mock the BFF via `page.route`.
- [ ] 7.2 Add an overlay spec: focus trap, Escape, focus return, scroll lock, reduced motion for every `Sheet`, `Dialog`, `AlertDialog`.
- [ ] 7.3 Add axe and landmark checks (one `main`, one `h1`, skip link).
- [ ] 7.4 Update grep gates: zero `brand-`, old hex values, `confirm(`, `fixed inset-0` outside shared overlays; add the 1.6 brand-leak gate.
- [ ] 7.5 Add horizontal-scroll (`scrollWidth <= innerWidth`) and 44 px touch-target checks for mobile.
- [ ] 7.6 Run `npm run lint`, `typecheck`, `test`, `build`, then `test:e2e`, then `test:staging:public`. Keep a residual-risk list for authenticated screens not verified against a real backend.

## Compatibility risks

| # | Risk | Mitigation |
|---|---|---|
| R1 | Specs conflict (light-only vs light/dark/system; palette sources) | Decide at 0.1 |
| R2 | Trade dress / pixel-faithful clone | Decide at 0.2 |
| R3 | SSR hydration: `useIsMobile` returns `false` on the server, so phone users get a desktop-then-phone flash. TREK `ViewportRoute` is client-only and fetches one chunk. | Make the shell responsive in CSS first; JS only for behavior. Optionally a server-readable viewport hint cookie. Don't copy `ViewportRoute` verbatim. |
| R4 | Router mismatch: `react-router` (`useMatch`, `Navigate`) vs Next App Router | Replace with `usePathname`, `redirect`, layouts. Import no TREK routing code. |
| R5 | Tailwind 3 (`tailwind.config.js`, prettier plugin) vs Tailwind 4 CSS-first | Re-express tokens/plugins as `@theme` variables and utilities. |
| R6 | TREK admin is one tabbed page; Tripz has six server-guarded routes | Turn tabs into sidebar navigation; one capability check per layout. |
| R7 | TREK components depend on Zustand, `api/`, i18n `t()`, offline sync; Tripz uses hard-coded Vietnamese and server actions | Port presentational pieces only; rebuild data hooks on `features/*/api`. |
| R8 | TREK `lint:pages` and ratchet baselines (`lint:size`, `theme:lint`, `lint:layers`) don't apply | Don't import baselines; Tripz lint config governs. |
| R9 | Tripz overlay grep gate bans `fixed inset-0`; TREK `MSheet`, `MobileShell`, map takeovers use it | Build on `Dialog`/`Sheet`; if a full-screen takeover is unavoidable, add an explicit allowlist entry with a reason. |
| R10 | TREK `--m-*` glass blur/gradient lowers contrast; Tripz requires WCAG AA and reduced motion | Verify contrast per glass surface; drop blur under `prefers-reduced-motion`. |
| R11 | Test runner mismatch: TREK vitest/jsdom vs Tripz `node --test` | TREK tests can't be ported; write new Playwright/node tests, or decide separately to add vitest. |
| R12 | Importing `mobile.css`/`index.css` could break 16 px gutter and no-horizontal-scroll rules | Port token blocks only; verify with 7.5. |
| R13 | `useIsMobile` breakpoint (767) vs `AppShell` `md:` utilities at exactly 768 | Add a 767/768 boundary test. |
| R14 | Upstream drift (TREK v5.0.1 now) | Record the commit in the manifest; treat the port as a one-time fork. |

## Unverified
- Whether Tripz `server/` or `mobile/` depend on web code (AGPL scope).
- Whether `web/package.json` declares a license.
- Contents of the partner pages (not read in detail).
- Hand-written overlays beyond those named in the rebuild spec; a grep found `fixed inset-0` only in `ui/*` and `Destinations.tsx`.

First blocking step: 0.1/0.2, because the owner decisions change what sections 2 to 7 look like.
