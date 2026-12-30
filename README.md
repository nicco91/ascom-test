# Patient management

Browse patient records, spot active parameter alarms and edit demographics in a local Next.js application. The browser talks to a same-origin REST API. Only the server connects to Digistat with Basic Auth.

[Run locally](#getting-started) · [Verify without credentials](#testing-and-quality) · [Explore the architecture](docs/architecture.md) · [Find acceptance tests](docs/requirements.md#traceability)

## Application preview

![Desktop patient table with search, status filter, sortable columns and active alarms](docs/assets/desktop-overview.png)

<details>
<summary>Desktop patient details</summary>

![Editable demographics beside read-only parameters and an alarm indicator](docs/assets/desktop-patient-details.png)

</details>

<details>
<summary>Mobile list and patient details</summary>

<img src="docs/assets/mobile-overview.png" width="320" alt="Mobile cards with sorting and alarm badges">
<img src="docs/assets/mobile-patient-details.png" width="320" alt="Mobile dialog with demographics above readings and save controls">

</details>

All four screenshots show the running application with synthetic responses supplied by Cypress. The repository does not include a live demo dataset.

## Features

- Search both names in either order, filter by alarm status and sort by one field at a time. Resetting filters preserves the current sort.
- Scan the status column or mobile badges for active alarms. Open a row or card to inspect each reading and its alarm state.
- Edit names and sex with inline validation. The dialog protects unsaved edits during refresh and asks before discarding them.
- Use the keyboard to open details, navigate the dialog and return to the same patient across layout changes.
- Distinguish an empty list from no matches. Retry a failed refresh without repeating the save.

## Getting started

Use Git, Node.js **26.15.1** ([.nvmrc](.nvmrc)) and pnpm **12.30.1** ([package.json](package.json)). The default branch, `main`, contains the delivered application. Run commands from the workspace root.

```bash
git clone https://github.com/nicco91/ascom-test.git
cd ascom-test
pnpm install --frozen-lockfile
```

Installation prepares Husky and downloads the Cypress binary. For a first review without credentials, run `pnpm test`, `pnpm test:e2e` or `pnpm storybook`. Cypress exercises the application with intercepted records. Storybook shows individual UI components.

### Configuration

For live access, copy the example and fill in both credentials locally before starting Next.js.

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variable               | Required    | Purpose                                                            |
| ---------------------- | ----------- | ------------------------------------------------------------------ |
| `PATIENT_API_USERNAME` | Live access | Digistat Basic Auth username                                       |
| `PATIENT_API_PASSWORD` | Live access | Digistat Basic Auth password                                       |
| `APP_ORIGIN`           | Optional    | Pin the full trusted origin, including scheme and non-default port |

Keep `.env.local` private and restart the server after changes. Leave `APP_ORIGIN` empty to use HTTP on `127.0.0.1` with the current port. A pinned origin must match the browser address exactly. Setting an HTTPS origin requires a matching HTTPS server.

> [!WARNING]
> **Save changes writes to the shared Digistat API when credentials are configured.** Use intercepted Cypress flows to evaluate editing safely. The application has no user authentication or authorization. Keep it on loopback.

### Development

```bash
pnpm dev
```

Open the printed `127.0.0.1` URL, normally http://127.0.0.1:3000. Without credentials the page loads and displays a configuration message with a retry action. The patient endpoint returns HTTP 503.

### Local production build

```bash
pnpm build
pnpm --filter @ascom/web start
```

Open http://127.0.0.1:4173. Stop this server before running Cypress. Both modes require Node.js to serve the REST endpoints.

## Available commands

| Command                | Result                                                                           |
| ---------------------- | -------------------------------------------------------------------------------- |
| `pnpm dev`             | Start Next.js in development                                                     |
| `pnpm build`           | Write the production bundle to `apps/web/.next`                                  |
| `pnpm lint`            | Check code and [module boundaries](docs/architecture.md#automated-import-checks) |
| `pnpm format:check`    | Verify formatting without editing files                                          |
| `pnpm format`          | Apply Prettier to workspace files                                                |
| `pnpm typecheck`       | Check the workspace, Cypress and tooling tests                                   |
| `pnpm test`            | Run Vitest once                                                                  |
| `pnpm coverage`        | Run Vitest with V8 coverage gates                                                |
| `pnpm test:e2e`        | Build, serve, run Cypress and stop the test server                               |
| `pnpm storybook`       | Start the component explorer                                                     |
| `pnpm build-storybook` | Build the static explorer in `apps/showcase/dist/storybook`                      |

## Project structure and technology

| Location                                                     | Responsibility                                           | Main tools                                      |
| ------------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------- |
| [apps/web/app](apps/web/app)                                 | Pages and REST Route Handlers                            | Next.js App Router, React, TypeScript           |
| [Patient feature](apps/web/features/patients)                | Responsive results, queries, details and edits           | TanStack Table, TanStack Query, React Hook Form |
| [HTTP](apps/web/lib/http)                                    | Same-origin JSON transport                               | Ky                                              |
| [Composition root](apps/web/composition-root)                | Connect use cases to the adapter with server credentials | TypeScript factories                            |
| [Patient core](packages/patient-core)                        | Models, validation, repository contract and use cases    | Zod                                             |
| [Digistat adapter](packages/patient-infrastructure-digistat) | Generated types, mapping and authenticated transport     | openapi-typescript, openapi-fetch               |
| [Shared UI](packages/ui)                                     | Primitives, hooks and light theme                        | Tailwind CSS, shadcn/ui, Radix UI, Lucide       |
| [Showcase](apps/showcase)                                    | Component stories                                        | Storybook, Vite                                 |
| [Browser tests](cypress/e2e) and [tooling](tooling)          | User flows and import rules                              | Cypress, ESLint                                 |

## Architecture overview

The arrows show the runtime request path. See [module dependencies and sequence diagrams](docs/architecture.md) for the source boundaries and save flow.

```mermaid
flowchart TD
  Screen[Patient grid and edit dialog] --> Query[TanStack Query]
  Query --> Client[Feature operations and Ky]
  Client -->|Same-origin JSON| API[Next.js proxy and Route Handlers]
  API --> Core[Patient use cases]
  Core -->|Repository contract| Adapter[Digistat adapter]
  Adapter -->|HTTPS with Basic Auth| Service[Digistat API]
```

## Testing and quality

All standard checks run without Digistat credentials. Vitest covers logic, components and import rules. Testing Library exercises user interactions and MSW supplies synthetic HTTP responses. Cypress tests the production build on `127.0.0.1:4173` with a pinned origin. Keep this port free.

Coverage gates require **80%** for statements, lines and functions and **75%** for branches. See the [verification record](docs/implementation-plan.md) for measured results.

For focused checks, run `pnpm exec vitest run tooling` or `pnpm exec vitest run packages/patient-core packages/patient-infrastructure-digistat`. Each library also supports `pnpm --filter @ascom/patient-core typecheck` or `pnpm --filter @ascom/patient-infrastructure-digistat typecheck`.

## Component library

Run `pnpm storybook` and open http://127.0.0.1:6006 or the alternate loopback URL offered by Storybook. The showcase imports the public UI package and stylesheet. Stories demonstrate theme tokens, component states and keyboard interactions. Match each [story folder](apps/showcase/src/stories) to its Atomic Design title, for example `atoms/button.stories.tsx` and `Atoms/Button`.

## API integration

| Browser request            | Digistat operations                                                          |
| -------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/patients`        | `GET /Patient/GetList`                                                       |
| `PATCH /api/patients/{id}` | `GET /Patient/GetList`, merge the edited fields, then `POST /Patient/Update` |

The server reads the latest record because Digistat expects a complete patient. The browser sends only changed demographic fields. Runtime validation checks records because the public specification omits response schemas.

To refresh the committed types from [Swagger](https://mobile.digistat.it/CandidateApi/swagger/v1/swagger.json), run the following with network access. Review the generated diff before committing. Never edit generated output by hand.

```bash
pnpm --filter @ascom/patient-infrastructure-digistat generate:api
```

## Assumptions and limitations

- Live data depends on the external service. Each update reads the full list. Filtering and sorting run locally on all records.
- Concurrent writes can overwrite edits to the same field. After an uncertain save, verify the record before retrying.
- The accessibility target is WCAG 2.2 AA. Keyboard and responsive tests cover selected interactions and do not establish formal conformance.
- Deployment, dark mode and localization are outside this local exercise.

## Documentation

- [Requirements and test traceability](docs/requirements.md)
- [Architecture, decisions and trade-offs](docs/architecture.md)
- [Delivery status, verification and history](docs/implementation-plan.md)

## Development workflow

Use `develop` as the integration branch. Start feature branches from it and use Conventional Commits. Husky runs lint-staged and commitlint. The [Workspace quality workflow](.github/workflows/quality.yml) checks PRs to `develop` and `main` on Linux, including commit messages, lint, formatting, types, coverage, Storybook and production Cypress flows.

See [project conventions](AGENTS.md) and [optional agent setup](docs/agent-setup.md) for contributor guidance.
