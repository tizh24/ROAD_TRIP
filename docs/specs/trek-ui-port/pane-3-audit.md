# TREK UI port: audit and ordered checklist (pane 3)

Scope: audit only. No application code was changed.

- TREK source: `C:\Users\84812\AppData\Local\Temp\trek-ui-source-20261031\client\src` (React 19 + Vite + react-router + Zustand + Dexie + Tailwind v3).
- Tripz target: `D:\ROAD_TRIP\web\src` (Next 16 App Router + server actions + Tailwind v4 + shadcn/Radix).
- Basis: directory listings, line counts, `client/CLAUDE.md`, `pages/PATTERN.md`, `tailwind.config.js`, `index.css` tokens, `App.tsx` routes. Individual TREK pages were not read line by line; item notes marked "infer" come from file names and structure.

## 1. Blocking risks (resolve before writing code)

| ID | Risk | Evidence | Consequence / required action |
|---|---|---|---|
| R1 | TREK is licensed AGPL-3.0; the Tripz repo has no LICENSE file. | `LICENSE` at TREK root; `TRADEMARKS.md` says the license grants no right to the TREK name, logos or trade dress; `NOTICE.md` lists third-party attributions. | A direct port is a derivative work; network-use copyleft applies to a hosted web app. The owner must decide licensing and attribution before any copy. Do not port `TrekMark`, `TrekIcon`, the name "TREK", or the brand assets. Add a NOTICE entry. |
| R2 | Different frameworks and data model. | TREK: Vite SPA, react-router, Zustand `store/`, `repo/` + Dexie offline cache, mutation queue, WebSocket. Tripz: App Router, server actions, cookie `rt_access`, CSRF, gateway client. | Port presentation only. Do not bring `store/`, `repo/`, `sync/`, `api/`, `db/`, `push/`. Replace `react-router` links/hooks with `next/link` and `usePathname`; add `"use client"` boundaries. `web/AGENTS.md` requires reading `node_modules/next/dist/docs/` before writing Next code. |
| R3 | Token system mismatch and a name collision. | TREK: Tailwind v3 `tailwind.config.js`, semantic `bg-surface*`, `text-content*`, `border-edge*`, `bg-accent*`, vars in `index.css` (`--bg-*`, `--text-*`, `--border-*`, `--accent*`, `--radius-*`, `--z-*`, `--nav-h`). Tripz: Tailwind v4 `@theme inline` in `app/globals.css` with shadcn oklch tokens. | Redeclare TREK tokens under `@theme`. TREK `accent` is a brand fill; shadcn `accent` is a hover background. Rename TREK's to `brand` (or similar) to avoid breaking existing `components/ui/*`. |
| R4 | i18n. | TREK uses `t('key')` backed by `@trek/shared`; `LoginPage` alone has 53 `t(` calls. Tripz strings are hard-coded Vietnamese. | Replace keys with the existing Vietnamese copy. Keep labels that e2e selectors use (for example "Email", "Mật khẩu", "Đăng nhập", "Cộng tác viên", "Gỡ thành viên"). |
| R5 | Branch baseline. | PR #2 (`ui/redesign`, 8-phase redesign) is not merged; its CI integration job is still red and is being handled by Codex. | Start every port task from `dev` after PR #2 merges, otherwise it conflicts with the whole redesign. |
| R6 | Review requirements already agreed on PR #2 must survive the port. | Trip list paging (20) and "nearest" ordering in `api/trip-list-model.ts`; collaboration panel search/filter/paging (10) in `api/collaboration-model.ts`; one destination-day `<select>` per stop; confirm dialogs for removing a member and deleting a stop. | TREK grid/sidebar layouts must not remove these. Keep the model files and their tests. |
| R7 | No TREK counterpart for several Tripz areas. | TREK has no billing/payment, partner, USER/PARTNER/ADMIN roles, or token-based invitation accept flow of the same shape. | Restyle with shared primitives only. Do not invent flows. |
| R8 | Tripz CI e2e depends on exact UI contracts. | `web/scripts/prepare-local-e2e.mjs` logs in via labels "Email", "Mật khẩu", button "Đăng nhập"; `web/e2e/journey-c.spec.ts` depends on aria names and dialog buttons. | Keep these names/roles stable or update the e2e in the same task. |

Other lower risks:
- Fonts: TREK ships dozens of `@fontsource` packages plus Poppins/Geist; Tripz uses Inter via Next fonts. Do not import the font set.
- Maps: TREK has Leaflet and MapLibre/Mapbox GL renderers (`components/Map`, 187 files) with a chunk-split gate; Tripz uses `react-leaflet`. Do not add `maplibre-gl`.
- Lint regime: TREK enforces page-pattern, size, layers, theme and i18n ratchets; Tripz does not. Do not import those scripts; follow Tripz ESLint.
- Icons: TREK `lucide-react` 0.577 vs Tripz 1.30, so verify icon names after copying.
- Mobile: TREK has a separate `mobile/` shell; scope here is desktop only, Tripz stays responsive.
- Size: TREK pages are large (LoginPage 1340, TripPlannerPage 977, JourneyDetailPage 871 lines); porting them whole would create oversized Tripz components. Split by section.

## 2. Route to TREK source to Tripz target mapping

| Surface | Tripz route / files | TREK source | Notes |
|---|---|---|---|
| Shell | `app/(main)/layout.tsx`, `components/shell/{AppShell,WorkspacePage,nav-config.ts}`, `components/ui/{sidebar,Navbar}` | `components/Layout/{Navbar(381), PageShell(42), PageSidebar(200), navItems(138), BottomNav, MobileTopBar}`; `--nav-h` in `index.css` | Drop addon/plugin nav, offline banner and version notice. Keep role-based nav from `nav-config.ts`. |
| Login / signup | `app/(auth)/login`, `app/(auth)/signup`, `features/auth/components/{AuthStage,LoginView,AccountAccessView}`, `features/auth/actions.ts` | `pages/LoginPage.tsx (1340)`, `shared/PasswordChecklist` | Visual only. No MFA, passkey, OIDC. |
| Forgot / reset | `app/(auth)/forgot-password`, `app/(auth)/reset-password`, `app/auth/recovery` | `pages/ForgotPasswordPage (122)`, `pages/ResetPasswordPage (168)` | Keep Supabase recovery flow. |
| Public trip | `app/(public)/trip/[id]` | `pages/SharedTripPage (98)` | |
| Public journey/profile | `app/(public)/profile/[username]`, `app/(public)/{explore,feed,community}` | `pages/JourneyPublicPage (776)` (closest) | No direct TREK equivalent for explore/feed/landing; reuse primitives only. |
| Landing | `app/(home)/page.tsx`, `features/community/components/landing/*` | none | Out of port scope except shared tokens. |
| Dashboard | `app/(main)/dashboard` | `pages/DashboardPage (784)`, `pages/dashboard/{dashboardModel,useDashboard,useTripSearch}` | Skip currency/timezone/collections widgets. |
| Trips list / new | `app/(main)/trips`, `trips/new`, `features/trip-planning/components/{TripListView,CreateTripForm}` | `pages/DashboardPage` trip grid, `components/shared/{EmptyState,Skeleton}` | Keep `trip-list-model`. |
| Trip detail / planner | `app/(main)/trips/[tripId]`, `planner`, `planner/[id]`, `planner/new`, `features/trip-planning/components/{TripDetailView,TripEditorView,RouteMap,PlaceSearch,SaveStatus}` | `pages/TripPlannerPage (977)`, `components/Planner/*` (225 files), `pages/tripPlanner/*` (96 files) | Largest item. Skip tours, assistant, bookings, lazy panels. |
| Invitations | `app/(main)/trip-invitations/[token]`, `features/trip-planning/components/{InvitationLandingView,CollaborationPanel}` | `pages/JoinTripPage (74)`, `components/Collab/*` (56 files) | Keep status text and paging. |
| Road trip | `app/(main)/road/[id]`, `features/trip-planning/components/RoadTripView` | `components/Roadtrip/*` (133 files: RoadtripSidebar, RangeStrip, DayWindowFields, RoadtripDayPicker, RoadtripLimitsCard) | Pick presentational parts only; skip EV charging and Google route import. |
| Memory | `app/(main)/memory/[id]`, `features/trip-memory/components/TripMemoryView` | `pages/JourneyPage (479)`, `pages/JourneyDetailPage (871)`, `components/Journey/*` (123 files) | Borrow day timeline layout; skip Dawarich/import/recording. |
| Profile | `app/(main)/profile`, `profile/settings`, `profile/collections`, `features/auth/components/{UserProfileView,ProfileSettingsForm}` | `pages/SettingsPage (98)`, `components/Settings/{AccountTab, AppearanceSettingsTab, ...}` | Tab layout only; skip API keys, LLM, integrations. |
| Billing | `app/(main)/profile/billing`, `app/(main)/payment`, `features/billing/api` | none | Restyle with shared primitives. |
| Travel book | `app/(main)/travel-book/[id]` | `components/Studio/*` (126 files), `pages/JourneyStudioPage` (closest) | Highest uncertainty; frame/toolbar only. |
| Partner / admin | `app/(partner)/*`, `app/(admin)/*` | `pages/AdminPage`, `components/Admin/*` | Out of the requested scope. |

## 3. Ordered tasks

Each task: TREK pattern to follow, Tripz target, acceptance. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` in `web/` after each.

### T0. Spec and decisions (no code)
- Create `spec.md`, `plan.md`, `tasks.md` in `docs/specs/trek-ui-port/` per SDD.
- Decide R1 (license/attribution) and R5 (merge PR #2 first).
- Record the skip list: assistant, tours, studio fonts, plugins, offline/PWA, vacay, atlas, admin, mobile shell.

### T1. Token and primitive foundation
- TREK: `tailwind.config.js`, `index.css` lines ~672-740, `theme/schemes.ts`, `components/shared/{Modal,ConfirmDialog,DialogShell,EmptyState,Skeleton,Spinner,Tooltip,Toast,SlidingTabs,CustomSelect,Kbd}`.
- Tripz: `app/globals.css`, `components/ui/*`.
- Map TREK values into `@theme`, rename `accent` (R3), keep dark mode. Rebuild primitives on Radix; do not copy TREK's custom popover/select code.
- Accept: existing pages unchanged in behavior; light/dark screenshots match the mapped palette; no new fonts.

### T2. Desktop shell
- TREK: `Layout/Navbar`, `PageShell`, `PageSidebar`, `navItems`.
- Tripz: `components/shell/AppShell.tsx`, `WorkspacePage.tsx`, `nav-config.ts`, `app/(main)/layout.tsx`.
- Accept: fixed navbar + offset content, role-based items, guest redirect and role navigation still work.

### T3. Auth screens
- TREK: `LoginPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `PasswordChecklist`.
- Tripz: `features/auth/components/*`, `app/(auth)/*`.
- Accept: form keeps `<form action>`, `name="email"`, `name="password"`, labels and button names (R8); e2e login in `prepare-local-e2e.mjs` still passes.

### T4. Public routes
- TREK: `SharedTripPage`, `JourneyPublicPage`.
- Tripz: `app/(public)/trip/[id]`, `profile/[username]`, `explore`, `feed`.
- Accept: server-rendered metadata retained; guest access unchanged.

### T5. Dashboard and trip list
- TREK: `DashboardPage` + `pages/dashboard/*`.
- Tripz: `app/(main)/dashboard`, `trips`, `trips/new`.
- Accept: paging (20), "nearest" ordering and counts per R6; regression test with a 600-row list still passes.

### T6. Planner / trip detail (split into sub-tasks)
- T6a layout frame and day panel; T6b stop list and per-stop day select; T6c map panel; T6d place search and add-stop; T6e save status and conflict handling.
- TREK: `TripPlannerPage`, `components/Planner/*`, `pages/tripPlanner/*`.
- Tripz: `features/trip-planning/components/{TripDetailView,TripEditorView,RouteMap,PlaceSearch,SaveStatus}`.
- Accept: keyboard, `busyStopId`, conflict handling and delete confirmation preserved; 30-day trip stays usable.

### T7. Invitations and collaboration
- TREK: `JoinTripPage`, `components/Collab/*`.
- Tripz: `InvitationLandingView`, `CollaborationPanel`, `app/(main)/trip-invitations/[token]`.
- Accept: `journey-c` e2e assertions unchanged (status text, member row label, remove dialog).

### T8. Road trip
- TREK: `components/Roadtrip/{RoadtripSidebar,RangeStrip,DayWindowFields,RoadtripDayPicker,RoadtripLimitsCard}`.
- Tripz: `RoadTripView`, `app/(main)/road/[id]`.
- Accept: no new map dependency; existing data fields only.

### T9. Memory
- TREK: `JourneyPage`, `JourneyDetailPage`, `components/Journey/*`.
- Tripz: `TripMemoryView`, `app/(main)/memory/[id]`.
- Accept: expense/category Vietnamese labels kept; empty and long states handled.

### T10. Profile
- TREK: `SettingsPage`, `components/Settings/{AccountTab,AppearanceSettingsTab}`.
- Tripz: `app/(main)/profile*`, `UserProfileView`, `ProfileSettingsForm`.
- Accept: profile update action and OAuth entry points unchanged.

### T11. Billing and payment
- Tripz: `app/(main)/profile/billing`, `app/(main)/payment`.
- Restyle only with T1 primitives. Accept: payment and error states unchanged.

### T12. Travel book
- TREK: `components/Studio/*` (frame/toolbar patterns only).
- Tripz: `app/(main)/travel-book/[id]`.
- Accept: scope confirmed with the owner first; do not port the realtime spread/sticker editor.

### T13. Final verification
- Full gates (`lint`, `typecheck`, `test`, `build`).
- Mock-gateway screenshots (desktop and mobile) of every route above, with the big-data set.
- Real-Supabase e2e (`prepare-local-e2e`, `journey-c`) in CI.
- Update `docs/design/handoff.md` and the NOTICE/attribution file.

## 4. Open questions for the owner

1. License and attribution approach for AGPL-3.0 code (R1).
2. Confirm travel-book scope (T12): trim to frame only, or defer.
3. Confirm that mobile and partner/admin areas are out of scope.
