# TREK UI/UX port - Implementation plan

**Input:** `spec.md`  
**Status:** Draft for approval

## 1. Delivery strategy

Port TREK client presentation code incrementally into the existing Next.js web
application. Tripz's App Router, server actions, BFF/Gateway access, feature
APIs, authorization, analytics and route URLs remain the integration boundary.
TREK's React Router, Vite entry point, Zustand stores, API client, domain
repositories and backend code are not imported into runtime.

Each adapted source file must retain its upstream copyright and AGPL notice,
have a provenance entry recording its TREK path and source commit, and be
modified only through normal Tripz review and test gates.

## 2. Licence delivery

1. Add a third-party notice and source-provenance manifest for all TREK-derived
   files.
2. Include the AGPL-3.0 licence text and a visible source-availability link in
   the deployed web application.
3. Publish the exact corresponding source for every deployed build at a stable
   URL, with build/version traceability.
4. Replace TREK names, logos, icons, product copy and non-licensed media with
   Tripz equivalents before any public deployment.
5. Obtain written permission before retaining any TREK trade dress whose use
   exceeds the AGPL code licence.

## 3. Shared UI foundation

1. Extract TREK token, typography, surface, spacing, border, elevation,
   density and light/dark/system appearance behavior into Tripz's global CSS
   token layer.
2. Adapt TREK's `PageShell`, `PageSidebar`, `Navbar`, notification, offline
   banner, toast and route fallback patterns to Next layouts and existing
   Radix primitives.
3. Build the phone-only shell: mobile top bar, bottom navigation, sheets,
   viewport-specific route composition and mobile tokens.
4. Keep Next's server/client component boundaries explicit. Stateful TREK-like
   interactions live in isolated client components and consume Tripz APIs.
5. Add application-wide loading, error, not-found, unauthorized and forbidden
   UI patterns matching the ported system.

## 4. Route port sequence

### 4.1 Account and core shell

- Port the TREK login, password recovery and reset visual flow to Tripz auth.
- Port Dashboard, trip list and create-trip entry points.
- Preserve BFF auth, return path and role gates.

### 4.2 Planner and trip workspaces

- Port the planner's desktop workspace and dedicated phone trip screen pattern
  to `/planner/*`, `/trips/*`, invitations and road mode.
- Adapt itinerary, map, place search, collaborator, save, ordering, conflict,
  loading and error UI to current Tripz models.
- Use the TREK files/collections visual patterns for memories, travel books,
  payment and profile collections only where Tripz already supplies equivalent
  data/actions.

### 4.3 Account, public and community screens

- Port settings/profile information hierarchy, notification patterns and
  public sharing/detail screens.
- Port explore, public trip, community feed and profile layouts while keeping
  existing public visibility and guest-login behavior.

### 4.4 Partner and administration

- Apply TREK administration, table, queue, form, filter and detail-pane
  patterns to partner and Tripz admin routes.
- Preserve all Partner, Moderator and Admin capability checks and ensure
  honest empty states for integrations that do not have data.

### 4.5 Mobile completion

- Build a dedicated responsive composition for every affected route group.
- Validate phone behavior at 320, 375, 390 and 430 pixels, then tablet and
  desktop at 768, 1024, 1280, 1440 and 1920 pixels.

## 5. Component mapping

| TREK pattern | Tripz target |
| --- | --- |
| `PageShell`, `PageSidebar`, `Navbar` | `(main)`, `(partner)` and `(admin)` layouts |
| MobileShell, BottomNav, MobileTopBar | protected Tripz phone navigation and page chrome |
| Dashboard, Trips | dashboard, trip list and trip detail |
| TripPlanner, Map, Collab, Budget | planner, road, collaboration and expense/memory views |
| Settings, Notifications | profile settings, billing, collections and notification feedback |
| SharedTrip, JourneyPublic | public trip, explore and public profile routes |
| Admin tables and settings patterns | partner and admin workspaces |

## 6. Verification

- Unit tests for ported state mapping and client interactions.
- Route-level component tests for loading, empty, error, confirmation and
  permission states.
- Playwright guest, traveler, partner and admin flows at the viewport matrix.
- Keyboard, focus, escape, focus-return, scroll-lock, contrast and
  reduced-motion checks.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, targeted
  and full E2E; then hosted staging smoke after deployment.

## 7. Non-goals and guardrails

- No migration of the TREK backend or new TREK product modules.
- No database migration unless a pre-existing Tripz UI action cannot be wired
  without a separately specified backend change.
- No route or authorization contract change without a compatibility decision.
- Landing remains untouched.
