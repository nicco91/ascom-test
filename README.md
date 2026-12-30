# Patient management app

A frontend engineering exercise for browsing patient records, identifying parameter alarms and editing demographic details.

## Setup

Use Node.js 26.15.1 (see `.nvmrc`) and pnpm 12.30.1. From the repository root run `pnpm install --frozen-lockfile`.

## Local development and testing

Run these commands from the workspace root.

- `pnpm dev` starts the Next.js App Router on loopback. Open the URL printed by Next.js.
- `pnpm typecheck` checks both apps and every workspace package.
- `pnpm test` runs Vitest once with jsdom and Node environments.
- `pnpm build` writes the production bundle to `apps/web/.next`.

The page shows a retry action when credentials are missing. For local patient access copy `apps/web/.env.example` to `apps/web/.env.local`, set both Basic Auth values and restart Next.js. The browser uses `GET /api/patients` and `PATCH /api/patients/[id]` on 127.0.0.1. **Save changes writes to the shared Digistat API** when credentials are configured. Use the intercepted Cypress flows for synthetic editing checks. Missing credentials return 503. Keep the application local.

Leave `APP_ORIGIN` unset for HTTP on 127.0.0.1 with the current port. To restrict requests to a specific origin, set it to the full origin including scheme and non-default port, e.g. `http://127.0.0.1:3000`. HTTPS requires a matching HTTPS server. This setting does not enable TLS or authenticate users.

After building, run `pnpm --filter @ascom/web start` for the local production server at `http://127.0.0.1:4173`. Both modes require a Node.js server for the REST endpoint. The app has no user authorization and must remain local.

## Package checks

Run `pnpm --filter @ascom/patient-core typecheck` or `pnpm --filter @ascom/patient-infrastructure-digistat typecheck` to check either library independently. Run `pnpm exec vitest run packages/patient-core packages/patient-infrastructure-digistat` for their synthetic tests.

## Project guide

- [Requirements and acceptance criteria](docs/requirements.md)
- [Architecture and trade-offs](docs/architecture.md)
- [Implementation status and approvals](docs/implementation-plan.md)
- [Contributor and agent instructions](AGENTS.md)

## Optional agent setup

The repository includes three optional skills and a Codex MCP configuration. See [Agent setup](docs/agent-setup.md) for sources, prerequisites and review guidance.

## Code quality

Run `pnpm lint` and `pnpm format:check` from the root. Lint checks the [workspace import rules](docs/architecture.md#automated-import-checks). Run `pnpm exec vitest run tooling` to verify permitted and rejected imports. Use `pnpm format` to apply formatting.

Installation runs Husky through the prepare script. The pre-commit hook lints staged code and formats supported staged files. The commit-msg hook requires Conventional Commits such as `fix(web): restore keyboard focus`.

Run `pnpm coverage` to test all workspace source trees with V8. Minimum coverage is 80% for statements, functions and lines and 75% for branches.

Run `pnpm test:e2e` to build the app, serve it at `http://127.0.0.1:4173`, run Cypress in headless mode and stop the Next.js server. Keep that port free. The test server pins APP_ORIGIN to this address. Installation downloads the Cypress binary.

PRs to `develop` and `main` run **Workspace quality** on Linux. It checks commit messages, lint, formatting, types, tests with coverage, the Storybook and production builds and Cypress. No API credentials are required.

## Component development

Run `pnpm storybook` and open http://127.0.0.1:6006 to inspect the shared theme and stories. Run `pnpm build-storybook` to generate the static site in `apps/showcase/dist/storybook`.

Keep stories in `apps/showcase/src/stories/<level>` and match the Storybook title to the Atomic Design level, for example `atoms/button.stories.tsx` and `Atoms/Button`. Import shared components from `@ascom/ui` and load the public stylesheet in the Storybook preview.

## API types

Run `pnpm --filter @ascom/patient-infrastructure-digistat generate:api` with network access to regenerate the client types from the public Swagger document. Review and commit the generated diff. Never edit the generated file manually.
