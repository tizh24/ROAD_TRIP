# TREK UI/UX port - Tasks

**Status:** In implementation. Provenance foundation started; no TREK runtime
source file has been copied yet.

## Gate 0 - Required decisions

- [ ] G0.1 Confirm `trek-ui-port` supersedes `tripz-ui-rebuild` for every
  non-landing web surface; record the older specification as superseded.
- [x] G0.2 Confirm a compliant boundary for TREK trade dress: written
  permission for an identical design, or a documented Tripz rebrand boundary.
- [ ] G0.3 Publish a durable URL for the complete corresponding source of every
  hosted build and record it in deployment documentation.
- [x] G0.4 Confirm the TREK source commit used for the port and freeze it in
  the provenance manifest.

## Workstream A - Shared, auth, public and traveler UI

- [ ] A1 Add TREK-derived-file provenance, notices and AGPL source headers.
- [x] A2 Port only required TREK design tokens into Tripz Tailwind v4 tokens;
  prevent collision with shadcn `accent` semantics.
- [ ] A3 Rebuild shared desktop shell from TREK `PageShell`, `PageSidebar` and
  `Navbar` patterns, retaining current Tripz role navigation and route guards.
- [ ] A4 Rebuild shared primitives and state feedback from TREK patterns using
  existing Radix components rather than importing TREK's router/store code.
- [ ] A5 Port login, signup, recovery, forgot-password and reset-password UI;
  preserve BFF form actions, labels and E2E selectors.
- [ ] A6 Port public trip, explore, feed, community feed and public profile
  screen composition without changing public-visibility behavior.
- [ ] A7 Port traveler dashboard, trip list and create-trip screens; preserve
  list ordering, pagination and filtering model tests.
- [ ] A8 Port planner and trip-detail frame, day/stop layout and map split view.
- [ ] A9 Port place search, stop add/edit/reorder, save/conflict and destructive
  confirmation interactions without changing planner commands.
- [ ] A10 Port invitation landing and collaboration patterns; preserve member
  filters, paging, status, capability rules and Journey C E2E behavior.
- [ ] A11 Port road-mode composition using presentational TREK Roadtrip patterns
  only; do not add TREK map providers or features.
- [ ] A12 Port memory, profile, settings, billing, payment, collections and
  travel-book UI using the closest TREK composition while preserving existing
  Tripz data/actions.

## Workstream B - Mobile, partner, admin and release quality

- [ ] B1 Build the dedicated Tripz phone shell from TREK MobileShell patterns:
  top bar, bottom navigation, sheets and route takeover rules.
  - Groundwork complete in `MobileChrome.tsx`; it is intentionally not wired
    until the shell can preserve exactly one semantic `main` element.
- [ ] B2 Provide route-specific phone compositions for auth, dashboard, trips,
  planner, invitations, road, memory, profile, partner and admin screens.
- [ ] B3 Port TREK admin table, toolbar, detail-pane, form and empty-state
  patterns to every Tripz admin route; preserve server-side capability guards.
- [ ] B4 Derive partner screens from the same TREK admin patterns, recording
  their provenance as derived because TREK has no partner product surface.
- [ ] B5 Replace remaining hand-written partner/admin overlays with shared
  Dialog/Sheet; retain confirmation, focus and error behavior.
- [ ] B6 Add legal/source UX: attribution notices, source availability link and
  build-SHA traceability, without TREK logos or product marks.
- [ ] B7 Add visual regression coverage at 320, 375, 390, 430, 768, 1024, 1280,
  1440 and 1920px for guest, traveler, partner and admin routes.
- [ ] B8 Add accessibility coverage for landmarks, skip links, focus trap,
  Escape, focus return, scroll lock, contrast, reduced motion and touch targets.
- [ ] B9 Add brand-leak/provenance checks and route-specific loading, empty,
  error and permission-state coverage.
- [ ] B10 Run web lint, typecheck, unit/contract tests, production build, full
  Playwright, local integration matrix and hosted staging smoke.

## Sequencing

1. Complete Gate 0.
2. Run A1-A5 and B1/B6 in parallel where files do not overlap.
3. Complete A6-A12 by route group, then B2-B5.
4. Complete B7-B10 after each route group and as the final release gate.

## Source audits

- [pane-3-audit.md](pane-3-audit.md): desktop/auth/public/traveler findings.
- [pane-4-audit.md](pane-4-audit.md): mobile/partner/admin/legal/quality findings.
