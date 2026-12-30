# Implementation plan and delivery status

## Delivery summary

Delivery is complete. [PR #21](https://github.com/nicco91/ascom-test/pull/21) merged the application and its documentation into `main` at [`20ecc85`](https://github.com/nicco91/ascom-test/commit/20ecc85359ad56691651eaf7982608ac2f35d267). A default clone checks out `main`. Ongoing integration uses `develop`.

Start with the [local setup](../README.md#getting-started), [acceptance matrix](requirements.md#traceability) or [architecture decisions](architecture.md#architecture-decisions).

## Completed milestones

Each row records a verified merge into `develop`. The initial Vite app was replaced by Next.js in PR #10. Vite still supports Storybook and Vitest.

| PR                                                   | Delivered work                             | Merge                                                                                              |
| ---------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| [#1](https://github.com/nicco91/ascom-test/pull/1)   | Optional agent configuration               | [`952acf7`](https://github.com/nicco91/ascom-test/commit/952acf73ad51a1db6fe196805019bf60069c987e) |
| [#2](https://github.com/nicco91/ascom-test/pull/2)   | Project requirements and development plan  | [`84598e3`](https://github.com/nicco91/ascom-test/commit/84598e3a75891e1230de4b822b5854a4f6681c57) |
| [#3](https://github.com/nicco91/ascom-test/pull/3)   | Workspace and TypeScript baseline          | [`06f10ca`](https://github.com/nicco91/ascom-test/commit/06f10ca285c126856eb18e3e8614406081aa1558) |
| [#4](https://github.com/nicco91/ascom-test/pull/4)   | Local quality checks and CI                | [`f0cea97`](https://github.com/nicco91/ascom-test/commit/f0cea970f41ddd0c19ee4d6c0468b3fbb5580f05) |
| [#5](https://github.com/nicco91/ascom-test/pull/5)   | UI theme and Storybook foundation          | [`953050a`](https://github.com/nicco91/ascom-test/commit/953050a97556389ea6895ad925aaafdd5ecf611d) |
| [#6](https://github.com/nicco91/ascom-test/pull/6)   | Shared display primitives                  | [`1d0e335`](https://github.com/nicco91/ascom-test/commit/1d0e335af52351ce6de62e2e1b0231af42d1f953) |
| [#7](https://github.com/nicco91/ascom-test/pull/7)   | Shared form controls                       | [`6204187`](https://github.com/nicco91/ascom-test/commit/620418771a090d069d6a54a0ab4c5c92c270b244) |
| [#8](https://github.com/nicco91/ascom-test/pull/8)   | Dialogs, alerts and notifications          | [`affeeb6`](https://github.com/nicco91/ascom-test/commit/affeeb602e0e8eb32ebac6ea04250c45d138b934) |
| [#9](https://github.com/nicco91/ascom-test/pull/9)   | Initial patient API integration            | [`2a1b11d`](https://github.com/nicco91/ascom-test/commit/2a1b11ddea5ee1a84728ff183fadf6e9e69322a5) |
| [#10](https://github.com/nicco91/ascom-test/pull/10) | Next.js migration and server boundary      | [`4836b35`](https://github.com/nicco91/ascom-test/commit/4836b3502df61d9688abdc88a6fc7d19288ae683) |
| [#11](https://github.com/nicco91/ascom-test/pull/11) | Patient list and alarms                    | [`3d30e8a`](https://github.com/nicco91/ascom-test/commit/3d30e8a18b334cefd3b842d6767e11ca8e6b7734) |
| [#12](https://github.com/nicco91/ascom-test/pull/12) | Search, sorting and filters                | [`cb44387`](https://github.com/nicco91/ascom-test/commit/cb4438751a8906a847b2a8d44167e3cfb32e2aaa) |
| [#13](https://github.com/nicco91/ascom-test/pull/13) | Patient details and draft editing          | [`3a55e0a`](https://github.com/nicco91/ascom-test/commit/3a55e0a9179bd3270e3b40d8a7b6afc7d2ada528) |
| [#14](https://github.com/nicco91/ascom-test/pull/14) | Demographic updates and refresh            | [`aaa31e0`](https://github.com/nicco91/ascom-test/commit/aaa31e0daeea2e1f99a3f7a23615294f3bcfad83) |
| [#15](https://github.com/nicco91/ascom-test/pull/15) | Responsive layout and accessibility review | [`67ddd54`](https://github.com/nicco91/ascom-test/commit/67ddd5407a57b4e63f99c29cba4dea8ad9f019b4) |
| [#16](https://github.com/nicco91/ascom-test/pull/16) | Domain and HTTP consistency with Ky        | [`1e2209b`](https://github.com/nicco91/ascom-test/commit/1e2209b8c0bd410268ce9abcf128b436a5c817d9) |
| [#17](https://github.com/nicco91/ascom-test/pull/17) | Editing lifecycle and draft preservation   | [`77c4012`](https://github.com/nicco91/ascom-test/commit/77c40129b1b68c3473515e902508352bbbc2990c) |
| [#18](https://github.com/nicco91/ascom-test/pull/18) | Responsive grid and focus restoration      | [`27134b4`](https://github.com/nicco91/ascom-test/commit/27134b4a76bd67841ac341ef3426ffb9115339d8) |
| [#19](https://github.com/nicco91/ascom-test/pull/19) | Automated architecture checks              | [`bd95570`](https://github.com/nicco91/ascom-test/commit/bd955705dfe4a3311955a71e8e27b56cf350c4ec) |
| [#20](https://github.com/nicco91/ascom-test/pull/20) | Delivery guide, previews and test matrix   | [`ca67808`](https://github.com/nicco91/ascom-test/commit/ca67808a1e0a97cf53bbe40b1b3acd399d614957) |

## Verification results

Local verification on macOS used Node.js 26.15.1 and pnpm 12.30.1. The application code is identical to `bd95570`. Documentation changes do not change the runtime. The [Linux job for PR #19](https://github.com/nicco91/ascom-test/actions/runs/52826642379) passed on `10d074a`. The [documentation checks](https://github.com/nicco91/ascom-test/actions/runs/52829336476) passed on `e949f91` and the [final delivery checks](https://github.com/nicco91/ascom-test/actions/runs/52831235862) passed on `ca67808`.

| Area           | Result                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Clean checkout | Verified the default clone on main at `20ecc85`, frozen installation and production build        |
| Local servers  | Development and production returned 200 for the page and 503 for unconfigured patient access     |
| Static checks  | ESLint, Prettier and workspace TypeScript checks passed                                          |
| Vitest         | 197 tests passed across 52 files, including 46 import checks                                     |
| V8 coverage    | Statements 95.95%, lines 96.46%, functions 93.20%, branches 89.22%                               |
| Cypress        | 31 tests passed across seven production browser specs using synthetic data                       |
| Storybook      | Development story index returned 200 and static build passed                                     |
| API generation | Regenerating from the public Swagger document produced no tracked differences in the clean clone |

The development server selected port 3001 and Storybook offered 6007 because the default ports were occupied. The production server and Cypress used 4173 in separate runs. Storybook 11 ignored the legacy `--no-open` flag. No shared patient records were written.

## Architecture review

1. **Domain and HTTP.** Preserve untouched values, check response identity and share Ky transport across feature operations.
2. **Editing.** Keep drafts across refreshes and block writes to unavailable patients.
3. **Grid.** Preserve filtering and sorting across layouts and return keyboard focus by patient ID.
4. **Enforcement.** Check direct module boundaries with ESLint using both passing and failing examples.

## Known limitations

Simultaneous edits can conflict and a missing response can leave the outcome of a write uncertain. The checks use synthetic data. They do not certify live write behavior or formal WCAG conformance. See [technical limits](architecture.md#limits-and-possible-extensions).

## Delivery checklist

- [x] Verify clean installation, local configuration, both server modes and Storybook.
- [x] Verify builds, automated checks and coverage thresholds.
- [x] Record keyboard, focus and responsive evidence, including layout changes with the dialog open.
- [x] Capture and review desktop and mobile previews with intercepted synthetic records.
- [x] Check internal Markdown links and render the five Mermaid diagrams locally.
- [x] Check tracked files and the delivery diff for credential material, real records and the excluded source document.
- [x] Record remaining limitations and link the accepted milestones.
- [x] Verify that the merge into `main` matches the approved revision of `develop` and that a default clone selects `main`.

## Implementation history

The following archive preserves approvals, intermediate decisions and test counts from each stage. The current [requirements](requirements.md) and [architecture](architecture.md) supersede earlier implementation notes.

<details>
<summary>Original approved sequence and feature reviews</summary>

### Approved sequence

| Branch suffix         | Deliverable                                                                                                  | Acceptance evidence                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| workspace             | pnpm workspace, catalog, shared strict TS settings, Vite app and UI package boundary                         | Clean frozen install, type check, build and a tested app shell                                                        |
| quality-checks        | ESLint, Prettier, Husky, lint-staged, commitlint, coverage thresholds, Cypress smoke test and GitHub Actions | Standard Linux PR checks run without credentials. Verify failures block merge once checks are registered              |
| ui-foundation         | Tailwind theme, shadcn workspace setup, Lucide, Storybook and first reusable button                          | Component tests, keyboard behavior and Storybook build.                                                               |
| ui-data-display       | Table, Badge, Skeleton and Separator                                                                         | Semantic tables, readable status labels, accessible loading examples and separator semantics                          |
| ui-forms              | Input, Label, Select and Field                                                                               | Associated labels, keyboard selection, disabled states and accessible error descriptions                              |
| ui-feedback           | Dialog, Alert Dialog, Alert, Spinner and Sonner                                                              | Focus containment and return, keyboard dismissal, confirmation and announced feedback                                 |
| patient-api           | Local proxy, generated types, typed client, runtime validation and query for the list                        | Synthetic MSW tests for valid, nullable, empty, malformed and failed responses. Check secrets stay outside the bundle |
| nextjs-migration      | Next.js App Router, server-side OpenAPI client and read-only REST endpoint                                   | Shell and route tests, production Cypress run and static bundle inspection                                            |
| patient-list          | Responsive patient grid, readable dates, parameter counts and accessible alarms                              | Test loading, error, empty and populated states, including zero and multiple alarms                                   |
| patient-grid-controls | Client-side filtering and sorting via TanStack Table                                                         | Cypress verifies combined controls, clearing filters, no matches, chronological dates and numeric counts              |
| patient-details       | Keyboard-accessible dialog with immediately editable fields and read-only parameter table                    | Row activation, focus restoration, missing parameters and alarm cues work with synthetic records                      |
| patient-edit          | Persist form changes, handle feedback and refresh                                                            | Intercept PATCH, verify unchanged fields and test cancel, duplicate submission, failure, retry and refreshed data     |

Add colocated component tests, UI stories and documentation alongside each change. Run the entire available suite on every PR, including new checks as they land. Record verification, PR links and merge status here. Keep live writes out of automated tests.

### Workspace breakdown approved

1. **chore(workspace)** Pin Node and pnpm, define workspace globs, shared catalog and lockfile, and document prerequisites. Verify a frozen install.
2. **chore(ui)** Add shared strict TypeScript configuration and the UI package with an explicit public entry point. Verify package resolution and type checking.
3. **feat(web)** Add the Vite shell, workspace dependency, Vitest and Testing Library test, root scripts and verified README commands. Verify clean install, browser startup, tests, type checking and production build.

Before installation, list any additional direct tooling dependencies for approval. Keep local agent tooling separate from the application PR. The initial CI and hook setup must not be reported as passing before it exists.

### Interaction defaults

- One case-insensitive search across given and family names, plus an alarm filter. Combine filters, preserve them on refresh and allow clearing both.
- Sort all displayed fields, using the original date, numeric count and alarm boolean. Keep selection tied to patient ID.
- Show a readable English calendar date without timezone conversion. Preserve the original timestamp in updates.
- Use a responsive data table without pagination. Revisit client-side pagination only if list size warrants it.
- Offer Male (M) and Female (F). Preserve null or unfamiliar codes when editing other fields.
- Open the form directly without an Edit step. Keep parameters read-only. Confirm dismissal of unsaved changes.

### Workspace verification

Verified a clean frozen install with Node.js 26.15.1 and pnpm 12.30.1, UI entry point resolution from the web app, strict type checking, one passing component test, browser startup on loopback and the production build. Merged in [PR #3](https://github.com/nicco91/ascom-test/pull/3) at `06f10ca`.

### Quality checks breakdown approved

1. Configure workspace ESLint and standalone Prettier.
2. Check staged files and Conventional Commits through Husky.
3. Enforce coverage across production sources.
4. Run an independent Cypress smoke test.
5. Check PRs on Linux and require the registered check on both target branches.

Verified lint and formatting. Both hooks rejected invalid input in isolated probes.

Coverage passed for the shell. A temporary untested UI module triggered the expected threshold failure.

The Cypress smoke test passed against the production preview without credentials.

The Workspace quality job targets PRs to develop and main. Register it as a required check after its first run. Verify protection before merging.

### UI foundation breakdown approved

Quality checks merged in PR #4 at `f0cea97`.

1. Share a light Tailwind theme and typography through the UI package.
2. Configure shadcn aliases, class utilities and Lucide.
3. Build Storybook locally and in CI.
4. Export a tested Button with keyboard support and stories.

Implemented the shared theme, workspace aliases, Storybook and Button. Verified Enter and Space increment the keyboard story counter and Tab skips the disabled control with a visible focus outline.

Frozen install, lint, formatting, types, seven Vitest tests, coverage gates, Storybook build, production build and Cypress smoke passed locally. The six theme text pairs have contrast ratios of at least 6.47:1.

[PR #5](https://github.com/nicco91/ascom-test/pull/5) review moved Storybook and all stories into apps/showcase. The UI package has no Storybook dependency.

Grouped Button and its tests under `packages/ui/src/components/button`. Both consumers retain the same public import.

Moved showcase stories to `src/stories/atoms` and grouped Button and Colors under Atoms for PR #5.

Replaced the handwritten Button with shadcn New York registry source. The showcase covers six variants and eight sizes. Retained safe form defaults and high-contrast keyboard focus.

Split Button examples into separate Sizes and Icons stories under Atoms/Button.

### UI foundation completion and approved sequence revision

[PR #5](https://github.com/nicco91/ascom-test/pull/5) merged into develop at `953050a`. Complete the three shared UI features before patient-api. Confirm component scope and any additional dependencies in each breakdown. Keep patient-specific composition, grid behavior and form validation in apps/web.

### UI data display breakdown approved

Build reusable display components in packages/ui and document them with synthetic examples in apps/showcase. Each task includes public exports, colocated tests and stories.

1. Table (Molecules) – verify captions, column headers, empty content and narrow viewport scrolling.
2. Badge (Atoms) – verify readable text and icon examples that convey meaning without relying on color.
3. Skeleton (Atoms) – demonstrate loading with a single accessible status and decorative placeholders.
4. Separator (Atoms) – cover horizontal, vertical, decorative and semantic use.

Run focused tests per component, inspect Storybook at desktop and mobile widths, then run all workspace checks and both builds before opening the PR.

### UI data display verification

Added Table, Badge, Skeleton and Separator from the official shadcn registry. The approved radix-ui package supplies both Slot and Separator. Nine new stories cover the four components.

Reviewed the showcase at 320 and 1280 pixels. A temporary Cypress probe observed ArrowRight without scrolling in Electron and Chrome. Direct browser verification confirmed that Tab focuses the narrow table and the arrow keys scroll its contents in both directions. Keep native keyboard scrolling in the browser review.

Applied the default shadcn Neutral light theme. Compared Table against the registry and verified in Storybook that row dividers use the border token while text uses foreground.

Showcase review renamed the populated table story to Default. Empty keeps its accessible caption visually hidden and Narrow demonstrates horizontal scrolling in a constrained container. Variants stories label each example with its variant name.

### UI forms breakdown approved

[PR #6](https://github.com/nicco91/ascom-test/pull/6) merged at `1d0e335`. Deliver four independent shadcn components with colocated tests and showcase stories.

1. Input with editable, disabled, read-only and invalid examples.
2. Label with associated enabled and disabled controls.
3. Select with keyboard selection, disabled options, groups and validation.
4. Field with descriptions, errors, horizontal layout and grouped controls.

Added 15 stories across Atoms and Molecules. Verified label focus, keyboard selection, disabled option skipping and Escape focus restoration in the browser. At 320 px the horizontal field, grouped fields and invalid Input, Select and Field examples fit without page overflow. The keyboard unit test stubs only the missing jsdom scrollIntoView method.

### UI feedback breakdown approved

[PR #7](https://github.com/nicco91/ascom-test/pull/7) merged at `6204187`. Add official shadcn primitives with tests and stories in five commits.

1. Spinner with accessible loading text and a busy button example.
2. Alert with default and destructive feedback.
3. Dialog with form and scrollable examples.
4. Alert Dialog with explicit confirmation and cancellation.
5. Sonner with five notification examples and the approved sonner dependency.

Verified focus cycling with Tab and Shift+Tab, Escape restoration, initial Cancel focus for destructive confirmation and a visible dismissible toast. The scrollable dialog fits a 320 × 480 viewport. Restarted the local showcase and matched all 44 stories to the static build, including 15 new feedback stories.

### Patient API breakdown approved

[PR #8](https://github.com/nicco91/ascom-test/pull/8) merged at `affeeb6`.

1. Verify Swagger and generate TypeScript types.
2. Restrict the authenticated local proxy to GetList.
3. Add a typed HTTP client.
4. Validate and map patient data.
5. Provide the patient list query and synthetic MSW integration tests.

Verified v1 declares GET for GetList without a response schema.

Implemented the read-only development proxy with synthetic upstream tests.

Added the same-origin openapi-fetch client. HTTP errors expose only the status.

Implemented Zod validation and patient mapping with synthetic identity, date and parameter tests.

Wired TanStack Query into the application root. The list hook propagates cancellation and surfaces failures immediately. MSW 2 matches Vitest and uses Node interception, so browser worker installation is disabled.

Local verification passed frozen installation, lint, formatting, types, 42 Vitest tests with coverage, both builds and two Cypress shell tests. A production build excluded synthetic credentials. openapi-typescript 7.13 declares TypeScript 5 as a peer. Regeneration was reproducible with workspace TypeScript 6.0.3.

Standardized web source and test filenames on kebab-case, including the app entry component. Public identifiers remain unchanged.

Centralized proxy actions and verified that unlisted reads and writes never reach the upstream.

PR #9 Linux coverage reported a late React update after Sonner dismissal. The regression test now disables automatic dismissal, flushes scheduled work inside act and unmounts before restoring real timers.

### Next.js migration breakdown approved

PR #9 merged at `2a1b11d`. Insert the migration before patient-list. Approved dependencies are next, @tailwindcss/postcss, postcss and eslint-config-next.

1. Prepare Next.js tooling in the web workspace.
2. Switch the shell to App Router with shared styles and a client query provider.
3. Isolate the authenticated OpenAPI client on the server.
4. Expose GET /api/patients and migrate the browser query.
5. Verify the production server with Cypress and CI.
6. Align setup, architecture and contributor guidance.

Keep Vite for Storybook and Vitest. No deployment or write endpoint is included.

Switched the web shell to App Router with shared CSS and an isolated query provider. The development server responded on loopback and the production build and shell tests passed.

Added the server-side typed Digistat read operation. Validate the original array before forwarding it and normalize display fields only in the browser.

The GET /api/patients Route Handler now owns upstream access. Synthetic MSW tests exercise both sides of the HTTP boundary.

Run Cypress against next start on loopback. Check that the actual server rejects unexpected query parameters and unsupported methods before upstream access. Exclude duplicate development route declarations when running production type generation.

Verified credential-free development returns 503 for GET /api/patients. The browser assets excluded synthetic build credentials and the upstream host. Production Cypress passed all four cases.

### PR #10 review breakdown approved

1. Move app, features and shared to the web root and align tooling.
2. Extract independent patient models, validation and repository contract.
3. Isolate Digistat transport, generated types and mapping.
4. Share trusted origin checks for HTTP and HTTPS.
5. Compose the repository in a thin Route Handler and align browser reads.
6. Verify boundaries, coverage, builds and documentation.

Domain models and the repository contract now compile independently. Keep nullable parameter lists intact in the domain and normalize them for display in the web feature.

The Digistat adapter implements the domain contract and owns OpenAPI generation. Its browser export is disabled. Credentials are supplied by the application.

A shared request guard compares the URL, Host and optional browser origin and fetch metadata. An explicit APP_ORIGIN pins the scheme, host and port. Invalid configuration is rejected.

Cypress caught Next.js normalizing 127.0.0.1 to localhost on the request URL. Restore the loopback IP only when the Host header matches, keeping the port check. Covered with a regression test and four passing production Cypress cases.

The Route Handler composes the repository and maps errors to private HTTP responses. The browser validates the REST payload before converting each domain patient into its display model.

Both libraries passed independent type checks and ten focused tests. ESLint probes rejected framework imports in the domain and Digistat imports in browser features. The browser export was inaccessible and the static build excluded synthetic credentials. Frozen install, lint, formatting, types, 62 tests with 96.8% branch coverage, both builds and four Cypress checks passed.

### PR #10 frontend simplification

Move repository composition to shared/server and group client reads and hooks under features/patients/api and features/patients/hooks. Remove the intermediate view model. The query regression test verifies the entire domain record, including omitted, null and empty parameter lists.

### PR #10 composition and proxy review approved

1. Rename the core and Digistat infrastructure packages and group models and contracts.
2. Resolve web imports through the same alias in Next.js and Vitest.
3. Add an injected patient list use case.
4. Compose server dependencies in a dedicated composition root.
5. Apply the origin guard to all API paths through Next.js Proxy.
6. Simplify the route and query, verify boundaries and update documentation.

Vitest resolves @/ to the web root, matching the TypeScript alias used by Next.js. Keep same-directory imports relative.

The core use case accepts a PatientRepository and forwards cancellation and errors. Its tests require no network or framework.

Only the composition root imports the Digistat adapter. A core read error lets the HTTP layer classify failed reads independently of the provider. Credentials are checked at request time.

Next.js Proxy applies the origin policy to /api/:path* before routing. Endpoint handlers retain query and method checks. Cypress probes both the patient endpoint and an unrelated nested API path.

The browser hook owns the same-origin fetch. Its MSW tests verify failures do not expose response bodies. The Route Handler uses the service from the composition root and retains endpoint-specific checks.

Local verification passed frozen installation, lint, formatting, types, 63 Vitest tests with 96.73% branch coverage, both builds and five Cypress checks. The development server returned 503 without credentials. Static assets contained neither the synthetic credentials nor the upstream hostname.

### PR #10 configuration and client review

Inject DigistatConfig at the composition root and move browser HTTP validation into a dedicated client. The adapter owns credential requirements and authentication. The application checks both environment values before creating the repository.

The patients client now owns HTTP status handling, no-store requests and validation of BFF responses. The hook forwards cancellation and applies cache and retry policy.

### Patient list breakdown approved

PR #10 merged at `4836b35`. Add TanStack Table and Lucide to the web app, derive display values, build the alarm indicator, render the responsive table, integrate query states and verify the flows with Cypress. Leave controls and patient details for their own PRs.

Implemented the patient table, date and parameter helpers, alarm indicator and query states. Synthetic Cypress cases cover mobile overflow, multiple alarms, empty parameters and recovery from a failed read.

Local lint, formatting, type checks, 71 Vitest tests, coverage thresholds, Storybook and production builds and seven Cypress tests passed.

PR #11 review updated family name weight, sex labels, date and count alignment and the Status column with an Alarm badge.

### Patient grid controls breakdown approved

PR #11 merged at `3d30e8a`. Control table state, implement name and alarm filters, build the toolbar, enable accessible sorting, display counts and no matches, then verify combined flows in Cypress.

Implemented controlled filters and single-column sorting, the responsive toolbar, result announcements and synthetic grid scenarios. No additional dependencies were needed.

Local verification passed lint, formatting, type checks, 77 Vitest tests, coverage gates (95% branches), Storybook and production builds and nine Cypress tests.

PR #12 review moved the count below the grid and placed an always-visible reset action after the status selector. It is disabled without active filters.

PR #12 review added distinct in-table messages for an empty dataset and no matching patients.

PR #12 review moved date and count alignment into typed column metadata. The existing Cypress assertions cover both headers and cells.

### Patient details breakdown approved

PR #12 merged at `cb44387`. Configure React Hook Form, Zod and @hookform/resolvers, render a separately scrollable parameter table, add demographics, compose the dialog, activate patient rows, confirm dirty dismissal and verify with Cypress. Keep writes for patient-edit.

Implemented local demographics, scrollable readings, accessible row activation, focus restoration and confirmation before discarding edits. Synthetic browser checks cover 100 readings on desktop, narrow and landscape screens. No update endpoint is included.

Local lint, formatting, types, 86 Vitest tests, coverage (94.47% branches), both builds and 14 Cypress tests passed. Cypress verified Tab and Space activation. Enter generated key events without a click in the test browser and remains unverified outside Cypress.

PR #13 review replaced the sex selector with a shared radio group and added spacing between parameter values and status.

### Patient edit breakdown approved

PR #13 merged at `3a55e0a`. Implement domain validation and update, Digistat transport, local POST, client mutation, form submission, save feedback and refresh, then synthetic Cypress verification. Changed names must contain non-whitespace characters and changed sex must be M or F.

Rechecked public Swagger for the JSON Patient update and HTTP 200 response. Implemented changed-field validation, server-side merge, authenticated transport, protected POST, mutation, feedback and refresh. Synthetic MSW and Cypress scenarios cover errors, duplicates and retry. No live write was performed.

Local lint, formatting, type checks, 108 Vitest tests, coverage (95% branches), Storybook and production builds and 16 Cypress tests passed.

### PR #14 review approved

Replace the local collection POST with PATCH on an individual patient, rename useDemographicsForm, unify the repository contract, separate core errors and verify the revised boundary. The upstream POST remains unchanged.

Local verification passed lint, formatting, types, 114 Vitest tests, coverage (95.04% branches), Storybook and production builds and 17 Cypress tests. The production server rejected collection POST and malformed PATCH IDs.

### Final UX review breakdown approved

PR #14 merged at `aaa31e0`. Add the aggregate alarm, verify keyboard and focus, check responsive layouts, review accessibility, refine feedback states and run regression tests. Follow with the separate code review and delivery documentation features.

Chrome checks covered Enter and Space, tab containment, radio navigation, filtered focus restoration and independently scrolling readings. The responsive matrix includes 320×480, 375×667, 667×375, 768×1024, 1280×720 and 1920×1080. A separate CSS zoom regression covers 200% at 1280×720 with long names. This is not a native browser zoom or screen reader certification.

Local lint, formatting, types, 119 Vitest tests, coverage (94.88% branches), Storybook and production builds and 25 Cypress tests passed. The focused Chrome run passed all 15 scenarios. No live writes were performed.

PR #15 review, option B. Integrate desktop controls and results in one panel, switch to cards and compact filters on mobile, and split demographics from readings in wide dialogs. Check transitions between layouts, reading scroll containment and focus after discard with synthetic patient data.

PR #15 follow-up. Adopt the shared shadcn Card for mobile patient results and cover the container in Storybook and component tests.

PR #15 mobile sorting review. Separate sorting from filters, place direction beside the field and verify filter reset, default order and layout transitions.

PR #15 desktop review. Move the details trigger to a non-sortable Actions column. Verify mouse and keyboard access, focus restoration, full-width empty states and exclusion from mobile sorting.

### Architecture review approved

PR #15 merged at `67ddd54`. Deliver four independent features in order, each with a separate review and merge into develop.

1. `domain-api-consistency` — preserve untouched values, expose single-record validation, align local response checks, classify failures and document the contracts.
2. `patient-editing-lifecycle` — preserve drafts across refreshes, handle unavailable patients, centralize draft conversion and editing, isolate discard confirmation and improve save feedback.
3. `patient-grid-architecture` — extract media queries, columns and grid state, separate desktop rendering and empty states, and restore focus from the grid.
4. `architecture-enforcement` — enforce package and server import boundaries and document the review outcomes.

### Domain and API consistency

Implemented the five approved tasks. Regression tests reproduced the loss of existing fields before the merge fix. Synthetic MSW tests exercise unexpected success statuses, failed reads and writes and cache preservation. The local REST endpoints and upstream contract remain unchanged.

Local lint, formatting, type checks, 135 Vitest tests, coverage gates (86.85% branches), Storybook and production builds and 27 Cypress tests passed. No live writes were performed.

PR #16 review approved Ky 2.3.0 for the shared browser transport. Replaced the patient client object with getPatients and updatePatient functions. Verified cancellation during reads, redirect policy, JSON serialization and disabled transport retries. Local lint, type checks, 136 Vitest tests, coverage gates (87.5% branches), both builds and 27 Cypress tests passed.

### Patient editing lifecycle

[PR #16](https://github.com/nicco91/ascom-test/pull/16) merged at `1e2209b` after approval of `147705d` and successful checks. Completed the six approved tasks covering session retention, missing patients, draft conversion, edit orchestration, discard confirmation and actionable failure feedback.

Reproduced draft loss before the fix. Verified refresh and PATCH 404 scenarios with synthetic Cypress data. Local lint, formatting, type checks, 146 Vitest tests, coverage gates (87.34% branches), Storybook and production builds and 29 Cypress tests passed. No live writes were performed.

### Patient grid architecture

[PR #17](https://github.com/nicco91/ascom-test/pull/17) merged at `77c4012` after approval of `438f46a` and successful checks. Extracted the media query hook, column definitions, controlled grid model, desktop rendering, empty states and selection with focus restoration. The production build identified a missing client directive on the shared hook. Added the directive and reran the build successfully.

Local lint, formatting, type checks, 151 Vitest tests, coverage gates (89.22% branches), Storybook and production builds and 31 Cypress tests passed. Synthetic browser flows restored focus to the same patient after switching layouts in both directions and discarding a draft.

### Architecture enforcement

[PR #18](https://github.com/nicco91/ascom-test/pull/18) merged at `27134b4` after approval of `9d802ab` and successful checks. Added direct workspace and server import checks to ESLint, tested permitted and rejected references and documented module responsibilities and static analysis limits. No new dependencies were required.

Local lint, formatting, type checks, 197 Vitest tests including 46 import checks, coverage gates (89.22% branches), Storybook and production builds and 31 Cypress tests passed. No live writes were performed.

PR #19 merged at `bd95570` after approval of `10d074a` and successful checks.

</details>

### Delivery documentation

PR #20 merged the reviewer guide, traceability matrix, diagrams, decisions, synthetic previews and verification record into `develop` after approval of `e949f91`. PR #21 merged the approved revision `ca67808` into `main` without changing the file tree.
