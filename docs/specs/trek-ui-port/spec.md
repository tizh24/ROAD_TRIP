# TREK UI/UX port for Tripz

**Status:** Approved for rebranded implementation  
**Date:** 2026-10-31  
**Reference:** `liketrek/TREK` client UI, AGPL-3.0

## Goal

Directly port the TREK client UI source, complete screen layouts and interaction
behavior into the Tripz web application while preserving Tripz's existing
product capabilities, URLs, authorization rules, API contracts, and backend
ownership. Public marketing landing work is excluded.

This is a faithful visual and interaction port, not a product-domain migration
from TREK. Tripz remains the user-facing product name.

**Owner decision (2026-10-31):** use the direct-port approach with a Tripz
rebrand boundary. TREK source may guide or supply adapted presentation code;
Tripz must not present itself as TREK or retain TREK product marks.

## License and attribution constraints

- The web work is treated as a derivative of TREK and must be distributed
  under AGPL-3.0. Users of the hosted application must be able to obtain the
  complete corresponding source for the deployed version.
- Keep required TREK copyright, licence, and modification notices for copied
  or adapted source files.
- Do not use TREK's name, logos, product marks, or misleading attribution.
  The product remains Tripz and uses Tripz branding.
- TREK's published trademark policy also claims trade-dress and design rights.
  Therefore a pixel-identical branded clone is outside the AGPL grant. If the
  requested result keeps a protected TREK visual identity beyond functional
  layouts and components, obtain written permission from TREK's maintainers.
  Changing only the logo may not be sufficient.
- Do not copy assets whose licence is not compatible with this project. Use
  Tripz-owned or separately licensed assets where needed.

## In scope

### Shared application experience

- Desktop sidebar, top bar, page frame, responsive phone shell, navigation,
  breadcrumbs, menus, toast/notification placement, loading, empty, error,
  offline and permission-denied states follow TREK patterns.
- Light/dark/system appearance, density, reduced-motion, keyboard navigation,
  focus management and accessible mobile navigation follow the TREK behavior
  where compatible with Tripz.
- Shared controls, forms, dialogs, sheets, tabs, tables, maps, list/detail
  arrangements and responsive breakpoints use the TREK visual system.

### Complete route-level UI/UX port

Each Tripz route is redesigned as a complete screen, not only placed inside a
new shell. For every route in scope, the port includes:

- The page's information architecture, content hierarchy, title area,
  toolbars, primary and secondary actions, filters, search, tabs and
  contextual navigation.
- The visual layout and interaction model of its working content: planners,
  trip timelines, itinerary/map splits, cards, tables, activity lists,
  collaboration panels, forms, settings sections, operational queues and
  detail panes.
- Route-specific responsive behavior. Phone views may use a different screen
  composition, bottom dock, action sheet, compact map/list switcher or other
  TREK-equivalent mobile interaction rather than a compressed desktop page.
- Route-specific loading, empty, error, permission, confirmation, destructive
  action and success feedback states.
- Equivalent keyboard and screen-reader interaction for every changed control
  and overlay.

### Faithful port rule

For every in-scope route, implementation must begin from the matching TREK
client source and preserve its component structure, spacing, responsive layout,
information hierarchy, control behavior, state transitions and interaction
patterns as far as Tripz's different domain data permits. It is not a
TREK-inspired redesign.

Required substitutions are limited to Tripz's product name, logo, user-facing
copy, routes, API/data bindings, legally incompatible assets and any visual
identity element that cannot be used under TREK's trademark policy without
written permission.

### Tripz route groups

| Tripz surface | Routes covered |
| --- | --- |
| Authentication | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/recovery` |
| Traveler shell and dashboard | `/dashboard`, `/trips`, `/trips/new`, `/trips/[tripId]` |
| Planning and collaboration | `/planner`, `/planner/new`, `/planner/[id]`, `/trip-invitations/[token]` |
| On-trip and memories | `/road/[id]`, `/memory/[id]` |
| Account and fulfilment | `/profile`, `/profile/settings`, `/profile/billing`, `/profile/collections`, `/payment`, `/travel-book/[id]`, `/partner/register` |
| Public product routes | `/explore`, `/trip/[id]`, `/feed`, `/community/feed`, `/profile/[username]` |
| Partner operations | `/partner`, `/partner/dashboard`, `/partner/listings`, `/partner/analytics`, `/partner/campaigns`, `/partner/reviews`, `/partner/billing` |
| Administration | `/admin`, `/admin/dashboard`, `/admin/moderation`, `/admin/partners`, `/admin/affiliates`, `/admin/finance`, `/admin/settings` |

### Explicitly excluded

- `/` public marketing landing and its marketing-only navigation/footer.
- New TREK product features that Tripz does not already have, including Vacay,
  Atlas, Journey Studio, plugins, help centre, document storage, passkeys and
  TREK's backend/domain implementation.
- Changes to existing Tripz route URLs, auth semantics, permissions, database
  schema, API endpoints, analytics contract or domain behavior.

## Behavioral requirements

1. Every existing Tripz page retains its current business actions and access
   boundaries after the visual port.
2. Every route is rebuilt internally around the equivalent TREK screen
   pattern. Merely applying a TREK sidebar, top bar or token layer to an
   existing Tripz page does not satisfy this specification.
3. Desktop layouts use the equivalent TREK information hierarchy. Phone
   layouts use a dedicated mobile shell rather than merely shrinking desktop
   sidebars.
4. The route shell must accurately show selected navigation state, preserve
   return locations after authentication, and never expose a restricted route
   in a client-side fallback.
5. Each route supports loading, empty, recoverable error and unavailable-data
   states in the same visual language.
6. Keyboard operation, visible focus, semantic landmarks, contrast and
   reduced-motion behavior must not regress.
7. Existing public and authenticated Playwright journeys remain valid after
   selectors are updated only where UI wording or semantic structure changes.

## Acceptance criteria

- All listed non-landing routes render with a complete TREK-inspired screen
  composition and route-specific desktop and phone interaction model.
- Existing traveler, partner and admin authorization tests pass.
- Existing critical trip planning, collaboration, road and memory flows retain
  their functionality and receive visual regression coverage at phone,
  tablet and desktop widths.
- License, source-availability and attribution requirements are documented in
  the repository and deployment handoff.
- No TREK brand assets or trademarked presentation remains in the Tripz build.

## Open decisions for planning

1. Which source-availability URL will be shown to users of the hosted Tripz
   application?
2. Will the Tripz web repository be made public, or will the corresponding
   source be offered through another durable public location?
3. Which TREK colour theme should be adapted to the existing Tripz wordmark
   and logo while retaining the TREK layout system?
