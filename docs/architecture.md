# Architecture decisions

These decisions describe the approved target. See [implementation status](implementation-plan.md) for what exists today.

| Decision                                  | Rationale                                                                                                   | Alternative and trade-off                                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router and Route Handlers     | Share the same REST boundary in development and production builds. Keep authentication in the Node runtime. | Vite is lighter for a static SPA but requires a separate production backend. Next.js adds server runtime and build dependencies. |
| pnpm workspace with private packages      | Keep patient logic in feature modules and reusable UI independent. Share versions through the catalog.      | A single package needs less configuration but provides a weaker boundary.                                                        |
| Tailwind, shadcn/ui, Lucide and Storybook | Reuse accessible primitives, semantic tokens and documented component states.                               | Custom primitives increase maintenance. Copied components still need tests and updates.                                          |
| TanStack Table and Query                  | Separate grid behavior from remote data and refresh stale records after updates.                            | Handwritten state would reduce dependencies but require custom sorting, caching and synchronization.                             |
| React Hook Form and Zod                   | Keep form state and runtime validation explicit.                                                            | Native validation needs less setup but offers less control over shared rules and error messages.                                 |
| openapi-typescript and openapi-fetch      | Type requests against the published API contract.                                                           | Manual types avoid generation but can drift. Regenerate after schema changes and verify runtime assumptions.                     |
| Vitest, Testing Library, MSW and Cypress  | Exercise component behavior and complete flows with deterministic data.                                     | Mocks can diverge from the service. Separate read-only smoke tests can verify connectivity without changing shared records.      |

## Request boundary

The browser reads GET /api/patients. Both Next.js servers bind to 127.0.0.1. Reject foreign hosts and origins, cross-site requests and unexpected query strings before making authenticated requests. Keep credentials out of public environment variables, logs and fixtures. These checks do not authorize users. Before hosting on Vercel, add user authentication, authorization and a trusted production origin policy. Keep deployment out of scope.

## Package boundaries

Next.js, TypeScript and Vitest resolve `@/` to apps/web. Keep relative imports within each directory. This avoids deep paths when moving route handlers or feature code. Libraries retain src directories and publish narrow workspace exports.

- @ascom/patient-core owns Patient, Parameter, their Zod validation, PatientRepository and the getPatients use case. Inject the repository manually to test cancellation and failures without HTTP or a dependency injection container. The use case currently delegates a single read and provides a place for future application rules.
- @ascom/patient-infrastructure-digistat depends on the domain and implements its repository contract. The wire fields already match the model, so the mapper validates unknown input and checks generated type compatibility without copying fields. The package disables browser resolution. It defines DigistatConfig and builds Basic Auth headers. The application supplies a validated credential pair at runtime. Injecting a named object keeps the credential source replaceable and avoids positional string arguments.
- apps/web/composition-root/patients.ts binds the use case to Digistat for each request using server configuration. Only this module imports the adapter. A core PatientReadError allows the HTTP layer to map failures without knowing the provider. The browser client owns the local REST request, checks its status and validates the payload before the hook caches it. The hook supplies cancellation and query policy.

Next.js Proxy applies the origin guard to `/api/:path*`. This covers future routes by default. Keep method and input validation in the handlers. Tests exercise the guard independently and through the production server. The request guard pins APP_ORIGIN when configured. Compare scheme, host and port and reject mismatched browser metadata. By default accept only HTTP on 127.0.0.1 for local development and production tests. Next.js rewrites loopback IPs to localhost in request URLs, so restore the IP only for matching Host headers. An HTTPS origin requires actual HTTPS and trusted hosting configuration. Never infer a trusted origin from arbitrary forwarded headers.

## Dealing with incomplete response schemas

Generate types from the upstream contract without editing generated output. Use openapi-fetch for the documented routes and Zod to validate list responses at runtime. A type assertion would hide malformed responses. An OpenAPI overlay would introduce a second contract to maintain. Apply display fallbacks at render time.

Use the list record for details because the observed response includes parameters. Avoid a second fetch for each dialog. The trade-off is possible staleness during concurrent edits. Submit only the three editable changes merged into the latest server-side Patient payload. Refresh the list after HTTP success and distinguish a failed refresh from a failed save. Do not assume Update returns JSON or retry writes automatically.

## Patient grid

Use a responsive semantic table with TanStack Table and shadcn/ui. Aligned columns support comparison and sorting across patients. The assignment also calls the read-only parameter list a grid. Cards would repeat field labels and make comparison harder. GetList returns the full collection, so client-side pagination would only change presentation. Start without pagination.

## Local UI package

Next.js transpiles @ascom/ui and Storybook consumes the private UI package directly through its TypeScript entry point. This avoids a separate build and watch process. Consumers must support TypeScript source. Group each component and its tests in a dedicated directory to keep related files together as the library grows. A single package entry point hides those internal paths from consumers.

## Quality tooling

Run Prettier separately to keep formatting independent from ESLint diagnostics. The Prettier config disables conflicting lint rules without running a formatter inside ESLint.

Use one Vitest run across both apps and every package so untested modules count toward workspace thresholds. V8 collects coverage in Node without an instrumentation step. Keep its provider version aligned with Vitest.

Cypress runs against next start on a dedicated loopback port after a production build. Exercise local rejection paths directly. Intercept browser reads and edits with synthetic data so tests cannot reach the shared API.

Use a single required GitHub Actions job with read-only repository access. This keeps the check name stable and avoids duplicate installs across jobs. A failure stops subsequent steps.

The UI package owns the light Tailwind theme. Importing its CSS in each consumer keeps styles consistent without a separate CSS build. Explicit source scanning includes workspace components even through symlinks.

The shadcn manifests route shared components into packages/ui. Use cn to merge conditional classes and consumer overrides. This adds clsx and tailwind-merge but avoids maintaining Tailwind conflict rules.

Storybook and all stories live in apps/showcase. The showcase consumes the public UI exports and stylesheet through a workspace dependency. Colocation would simplify discovery but require Storybook types in the UI package. Keep stories in sync with component changes in the same PR. It builds independently in CI to catch broken stories without bundling the explorer into the app. The workspace uses the platform binary for esbuild with its installation script disabled.

Button uses the [shadcn New York registry source](https://ui.shadcn.com/r/styles/new-york-v4/button.json) from `pnpm dlx shadcn@latest add button --view` in packages/ui. Import Slot from radix-ui and cn from the local utility. Keep buttonVariants in a sibling module for React Fast Refresh and export both through the package entry point.

Local differences require review on registry updates. Native buttons default to type="button" to prevent unintended submissions. The focus ring uses solid colors and an offset for contrast on white. Tailwind dark variants require an explicit class so system preferences cannot activate individual dark styles in the light theme.

Group stories by Atomic Design level (Atoms, Molecules, Organisms, Templates, Pages). Matching folders and titles make examples easy to locate while keeping the UI package independent of the taxonomy. Add levels as examples appear. Colors and Button are the first atoms.

## Shared UI delivery

Build the known display, form and feedback components before API integration so reviewers can assess accessibility and interaction in Storybook independently. Adding each primitive with its first consumer would reduce upfront work. Accept possible adjustments during integration and limit each feature to components with a known use case.

## Shared display components

Keep the shadcn Table semantic and independent of grid state. Its scroll container accepts keyboard focus with a visible inset outline so narrow tables remain usable across browsers. This adds a tab stop even when all columns fit. Pass aria-labelledby referencing the caption to name the group.

Use the umbrella radix-ui dependency for shared primitives to match the registry imports and avoid separate direct packages. This increases the install footprint. Badge shares the Button focus treatment and separates its variant helper for Fast Refresh.

The display primitives use New York registry output from the shadcn CLI. Skeleton hides decorative content and limits animation to motion-safe contexts. Separator uses Radix semantics directly.

Use the official shadcn New York Neutral light theme as the interim baseline in both consumers. The global border rule maps uncolored borders to the border token. Otherwise Tailwind uses currentColor and makes table dividers as dark as text. Defer custom branding until theme review.

## Shared forms

Use shadcn New York registry primitives and keep validation in consumers. This requires explicit associations between controls and messages but avoids coupling the shared package to a form library. Use a solid, offset focus ring for text and select controls to maintain contrast on the Neutral theme.

## Shared feedback

Use the shadcn New York registry and the existing Radix and Lucide packages. Use motion-safe animation for loading indicators and hide decorative spinners when adjacent text already names the operation.

Keep destructive alert descriptions at full opacity for legibility on white. Pair the color with an icon and explanatory text.

Keep Radix focus management and native portals. Bound modal content to the dynamic viewport and allow scrolling to keep actions reachable on short screens. Enlarge the icon close target to 24 pixels and use the foreground token for its focus ring.

Expose Sonner through the UI entry point so consumers can mount a single Toaster and call toast. Fix the theme to light instead of adding next-themes for system preferences outside project scope. Keep persistent errors next to the relevant action since toasts are temporary.

Regenerate directly from the public v1 schema and commit the output so builds and tests work offline after installation.

The Route Handler uses a fixed HTTPS endpoint through openapi-fetch and refuses redirects. Read credentials for each request and disable HTTP caching. Map missing configuration to 503 and upstream failures to 502 with empty bodies. This loses upstream diagnostics in the browser but avoids disclosing sensitive data.

Require distinct integer patient IDs for stable selection and edits even though Swagger marks all fields optional. Reject unexpected properties per additionalProperties false to avoid silently dropping data. Use `parameters ?? []` when rendering lists and preserve the original date-time strings.

Use a single in-memory QueryClient per application. Disable automatic retries for list reads to surface configuration and schema errors immediately, accepting manual recovery for transient failures.

Keep the upstream base URL in a server-side constant so local configuration cannot redirect Basic Auth credentials to another host.

The typed upstream client stays in @ascom/patient-infrastructure-digistat. The browser uses a shared Ky instance against a stable local REST path. The repository validates Digistat responses because Swagger omits the response schema. The browser client reuses the same domain validator at the second HTTP boundary. This costs an extra pass and includes Zod in the client bundle, but prevents malformed local responses from entering the cache.

## Patient list rendering

Use TanStack Table v8 createTable with controlled sorting and filters for each render. The React hook triggers the compiler compatibility lint rule because it exposes mutable state. Rebuilding the instance costs work on render but keeps the table independent of previous results. React owns the two state slices so fresh query results preserve user choices without storing patient names in URLs or browser storage. Use patient IDs as row keys and keep count and alarm accessors numeric and boolean.

Format the validated calendar prefix with Intl in UTC and en-GB. Converting the full timestamp to local time could shift a birth date. Keep the shared semantic table and its focusable scroll region to preserve column relationships on narrow screens.

Keep sex labels and column alignment local to the patient table so raw sex codes remain available for editing and shared table defaults stay unchanged.

Use TanStack row models for local filtering and sorting because GetList already delivers all records. This avoids requests per keystroke at the cost of processing the list in the browser. Attach the combined search to the family name column so a match in either name can be combined with exact boolean status filtering. Sort the ISO calendar prefix to ignore time and offset.

Keep the reset button after the status selector to prevent layout shifts. Disable it when inactive and return focus to search after reset so keyboard focus stays on an enabled control.

Use a shared TableCell spanning all columns for empty results. Size its message against the table viewport and use sticky positioning to keep it readable during horizontal scrolling. This preserves table semantics without a separate overlay.

The web app extends TanStack ColumnMeta with an optional className shared by headers and cells. This keeps alignment in each column definition and removes ID checks from rendering. The extension applies to all web tables.

## Patient details

A shadcn icon button in a dedicated Actions display column supports keyboard activation. Keep the column definitions stable to preserve the opener across renders. Register button refs by patient ID so row activation does not depend on DOM queries. The row handles clicks from this button and the other cells without covering their contents. This keeps table semantics and native keyboard activation without keyboard handlers on rows. Store the opening patient and resolve the current opener by ID for focus return. Resolve the record independently of sorting and filters.

Use React Hook Form with the Zod resolver for a local draft. Normalize missing values to empty controls only in the draft and preserve unfamiliar sex codes. Keep the source record intact.

Use a bounded flex dialog and the shared focusable table scroll container instead of scrolling the dialog. Sticky headings keep column context. Below 441px in height, constrain the demographics area separately so the footer and readings remain reachable. Parameter positions serve as keys because the read-only list has no row state and IDs are optional.

Use the shadcn new-york-v4 radio-group registry component with the existing Radix package and workspace cn helper. Strengthen border and focus contrast and hide the decorative indicator from assistive technology. Two visible options avoid opening a menu. Leave both unselected for missing or unfamiliar codes.

## Update boundary

`PATCH /api/patients/[id]` identifies a single record and accepts a strict nonempty changes object. A partial update avoids requiring the browser to replace the entire record. The adapter still sends the complete payload via POST /Patient/Update as required by Digistat. Compare form values with the initial draft and validate only changed fields. The server reads GetList before Update because no single-record read exists. This extra round trip keeps parameters and timestamps outside browser control and preserves unrelated recent edits. A race between read and write remains possible because the contract provides no version check.

Accept only upstream HTTP 200 and ignore the undocumented body. Return the merged record locally, then invalidate the list for authoritative data. Keep cached rows on refresh failure and offer a read-only retry. Never retry a write automatically because a timeout may follow a committed change.

The core owns one PatientRepository contract and separate transport-independent error classes. The read use case uses Pick to require only getPatients. The update use case needs both operations. This keeps read-only consumers independent of writes without a second repository interface.

## Final UX review

Keep the native patient button and its Space behavior. Handle Enter once on keydown and prevent the default action to avoid a second click. Browser tests reproduced a missing click for Enter in Cypress. The dialog reuses the patient alarm predicate and renders the summary outside its title to retain a stable accessible name.

Limit dialog height by both the containing viewport percentage and dynamic viewport units because CSS zoom can scale viewport lengths beyond the visible area. Allow the demographics area to shrink and scroll independently while reserving space for the readings and actions. Bound the parameter section and wrap long names instead of truncating patient information.

Use shared tokens for stronger control boundaries, focus and muted text. A reduced-motion media rule covers shared data-slot components including portalled overlays without duplicating overrides in registry transitions. Keep patient searches out of the URL and browser autocomplete.

Use one TanStack row model for both the desktop table and mobile cards. Subscribe to the 48rem media query with useSyncExternalStore so only one set of patient controls is mounted. A table snapshot during server rendering can briefly precede the mobile layout at hydration. Filters, sorting and selection live above the responsive views.

Use a 56rem container query for the dialog because viewport width alone does not account for modal margins. Stack sections below that threshold and bound each scroll area independently to keep the footer accessible. Skip form refocusing on discard so nested dialogs do not compete for focus restoration.

Use the root Card from the shadcn new-york-v4 registry (CLI 4.24.1) with the shared cn import and project exports. Omit unused subcomponents. A single native button fills the unpadded card, preserving keyboard activation and focus restoration without adding interactive roles to the container.

Keep mobile sorting outside the search landmark. Map field and direction directly to the shared TanStack sorting state so a filter reset preserves order and switching layouts preserves direction.

## Domain and API consistency

Copy the latest record and assign only defined editable fields. Spreading the entire validated changes object would let TypeScript callers overwrite existing values with explicit `undefined`, even though JSON cannot encode it. Draft comparison and merging share the editable field list. Changes to editable demographics must also update the validation schema. Concurrent edits to the same field still follow the last successful write.

Expose single-record and collection validators over the same patient schema. Only collections need duplicate ID checks. The browser checks PATCH identity separately because the expected ID belongs to the request.

Share one Ky instance in `apps/web/lib/http` across browser features. Compared with per-feature fetch helpers, Ky adds a runtime dependency but centralizes request defaults and JSON serialization. Each feature exports one function per operation and supplies the appropriate domain validator. Keep openapi-fetch on the server. Both operations require HTTP 200 and reject redirects, at the cost of explicitly handling any future success status. Disable automatic Ky HTTP errors so the client checks status before reading a body. Translate failures into HttpError with a code and optional HTTP status so consumers can choose feedback without parsing messages. Map 400 and 415 to invalid requests, 403 to forbidden, 404 to missing patient, 502 to upstream failure and 503 to service unavailable (missing configuration for patient requests). Other statuses remain unexpected. Fetch can report a rejected redirect as a network failure. A failed write response does not establish whether the upstream write committed. Preserve cancellation and avoid automatic write retries.

Set Ky retries to zero so TanStack Query controls retry policy. Disable the default Ky timeout to preserve the existing server timeout policy. A PATCH can span two sequential upstream requests, each with a 15-second deadline. A shorter browser timeout could hide a successful write. The browser has no separate deadline if the local server stalls.

## Patient editing lifecycle

The grid retains the opening record until dismissal or a confirmed save. Looking up the entire dialog by ID on each refresh previously unmounted the form when a record disappeared. Freeze demographics and birth date at opening and compare edits against those initial values. Read parameters and alarm status from the latest list by ID, independently of grid filters. This keeps readings current while preserving the draft. A concurrent change to an edited field can still be overwritten.

The feature converts missing values to form strings and delegates changed-field validation to the core. The edit hook coordinates submission, errors and dismissal. Compare current field values synchronously on close because asynchronous validation can delay the dirty flag. Keep the synchronous submission guard for back-to-back events. The discard dialog restores field focus only when editing continues.

A list omission blocks saving while the record is absent. A PATCH 404 blocks further writes for that session even if a stale list still includes the patient. Other failures preserve manual retry. For uncertain outcomes, suggest verifying the record in another tab to avoid replacing the draft. This requires a separate read but avoids an automatic second write.

## Patient grid architecture

PatientGrid composes the toolbar, desktop PatientTable, mobile cards, empty states and edit session. The feature owns column definitions and a single controlled TanStack model in usePatientGrid. Keeping the model above both views avoids synchronizing independent filters and sorting. The desktop view receives the model and renders semantic headers and cells. PatientEmptyState distinguishes an empty dataset from filtered results in both layouts.

The shared useMediaQuery hook subscribes to the active media query and uses a desktop server snapshot. Mark the hook as a client module because Next.js also resolves the public UI exports from server components.

The selection hook registers the mounted action buttons by patient ID. After the dialog closes, resolve the current opener so a layout switch can replace the original button. Fall back to the desktop scroll area, search input or empty mobile results. Explicit refs require an optional containerRef on the shared shadcn Table but avoid global selectors tied to accessible labels or input names. Keep the existing table ref on the native table.

## Automated import checks

The local ESLint rule `workspace/import-boundaries` checks direct module references under apps and packages. It resolves relative paths from the importing file and `@/` from apps/web. A path must stay in its own project. For workspace names the rule reads exact export keys from the three library manifests, including the public UI stylesheet and utilities.

| Importer             | Allowed workspace dependencies and responsibilities                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| UI                   | Shared presentation and hooks. No other workspace packages.                                                                            |
| Patient core         | Models, validation and use cases. No other workspace packages, Node built-ins, Ky, openapi-fetch, React or Next.js.                    |
| Digistat adapter     | Core contracts and models. Keep React and Next.js out of transport and mapping.                                                        |
| Web composition root | Assemble core operations and the Digistat repository using server configuration.                                                       |
| Web browser modules  | Use UI and core. Access server data through REST. The patient feature selects validators and the shared HTTP module handles transport. |
| Web configuration    | Read server settings without importing UI, app routes, components or features.                                                         |

Browser checks cover web features, lib, components and files declaring `"use client"`. They reject direct imports of config, composition-root, app/api, security, proxy, Node built-ins, server-only, next/headers and next/server. Route Handlers can still import the composition root. Only the composition root can import the adapter.

Name-only restrictions missed relative paths and required duplicate lists of public subpaths. A local rule handles normalized paths and existing manifest exports without an additional dependency graph tool. The trade-off is maintaining the library list and path conventions when introducing packages or aliases. Tests run ESLint against in-memory samples using real workspace paths and the active configuration.

The rule inspects literal imports, re-exports, TypeScript import types, dynamic imports and direct require calls. It does not follow transitive dependencies, resolve symlinks, evaluate computed expressions or inspect CSS. Keep server-only runtime controls and production builds as separate checks.
