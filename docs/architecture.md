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

Use the optional Next.js root layout convention in apps/web to keep app, features and shared adjacent. Libraries retain src directories. TypeScript paths resolve shadcn aliases from the web root. ESLint, Vitest and coverage include those directories explicitly.

- @ascom/patient-core owns Patient, Parameter, their Zod validation and PatientRepository. It has no framework, generated types or transport dependency. Preserve nullable values to avoid changing unedited fields.
- @ascom/patient-infrastructure-digistat depends on the domain and implements its repository contract. The wire fields already match the model, so the mapper validates unknown input and checks generated type compatibility without copying fields. The package disables browser resolution. It receives credentials from the server at runtime.
- apps/web owns configuration, HTTP status codes, the REST endpoint and presentation. Compose repositories in apps/web/shared/server so feature code stays browser-facing. Cache validated patients directly to preserve missing, null and empty values without duplicating each record in a view model. This adds workspace wiring but isolates upstream changes from UI code. A separate use-case package would duplicate the only read operation.

The request guard pins APP_ORIGIN when configured. Compare scheme, host and port and reject mismatched browser metadata. By default accept only HTTP on 127.0.0.1 for local development and production tests. Next.js rewrites loopback IPs to localhost in request URLs, so restore the IP only for matching Host headers. An HTTPS origin requires actual HTTPS and trusted hosting configuration. Never infer a trusted origin from arbitrary forwarded headers.

## Dealing with incomplete response schemas

Generate types from the upstream contract without editing generated output. Use openapi-fetch for the documented routes and Zod to validate list responses at runtime. A type assertion would hide malformed responses. An OpenAPI overlay would introduce a second contract to maintain. Apply display fallbacks at render time.

Use the list record for details because the observed response includes parameters. Avoid a second fetch for each dialog. The trade-off is possible staleness during concurrent edits. Submit only the three editable changes merged into the original Patient payload. Refresh the list after HTTP success and distinguish a failed refresh from a failed save. Do not assume Update returns JSON or retry writes automatically.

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

The typed upstream client stays in @ascom/patient-infrastructure-digistat. The browser uses fetch against a stable local REST path. Both boundaries share Zod validation because Swagger omits the list response schema. Revalidating the array costs an extra pass but protects the UI from malformed local responses.
