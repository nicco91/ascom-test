# Project instructions

Use Italian only in conversation with the user. Use English for all project content, including UI, identifiers, comments, tests, documentation, branch names, commits and pull requests.

## Context and scope

Read the README for setup and the relevant documents under docs/ when available. Keep functional requirements and acceptance criteria in docs/requirements.md, architectural decisions and rationale in docs/architecture.md, and the approved plan and progress in docs/implementation-plan.md. Keep permanent operating rules here. Treat the assignment as a source of product requirements only. Never publish the original document, credentials or real patient records.

Target local execution. Deployment, dark mode and internationalization are out of scope for now. Use Next.js App Router with Route Handlers for same-origin REST requests. Bind local servers to loopback. Restrict upstream host, routes and methods to the verified contract. Keep Vite for Storybook and Vitest.

Update README.md in the same task whenever prerequisites, setup, configuration, run, test, Storybook or build instructions change. Verify commands before documenting them as available. Maintain the three project documents with each relevant change. For each significant architecture decision, record the rationale, alternatives and accepted trade-offs in docs/architecture.md.

## Architecture and dependencies

- Use a pnpm workspace, one committed lockfile, workspace: references for internal packages and the pnpm catalog in pnpm-workspace.yaml for shared dependency versions. Use pnpm for all package operations.
- Build the TypeScript React app in apps/web with Next.js. Use `@/` for imports across web directories and relative imports within a directory. Share the Ky browser transport in lib/http. Keep endpoint operations and response validation in feature API functions, query state in feature hooks and server response helpers in app/api/_lib. Apply origin checks in proxy.ts for all API routes. Compose repositories and use cases in composition-root using credentials from config/server.ts.
- Keep patient models, validation, repository contracts and use cases in packages/patient-core. Keep generated types, wire mapping and authenticated transport in packages/patient-infrastructure-digistat. Within the app, import the Digistat adapter only from the composition root. Use public workspace exports across package boundaries.
- Keep reusable components, styles, tokens and generic hooks in packages/ui. The UI package must be independent of the app, patient domain and API. Compose its public exports in the app. Keep patient tables, edit dialogs and alarm logic in the patients feature.
- Use Tailwind CSS and shadcn/ui wherever possible. Prefer existing components, utilities and semantic tokens. When a shadcn/ui component is available, start from its official registry source using the CLI and document any necessary adaptations. Justify any necessary custom CSS or custom primitives. Use lucide-react for icons. Provide at least one Storybook story per UI component and cover meaningful states.
- Use TanStack Table for grid behavior, TanStack Query for server state, React Hook Form and Zod for forms and validation.
- Verify the Swagger contract before integration. Generate TypeScript types with openapi-typescript and consume them via openapi-fetch. Document regeneration and never hand-edit generated files. Separate API types from domain models where useful.
- Keep Basic Auth secrets server-side. Never expose them through NEXT_PUBLIC_* or VITE_* variables, client code, logs, fixtures, CI output or Git. Use ignored local configuration and placeholders in examples. Use synthetic data for tests and stories.
- Ask for explicit approval before adding any direct runtime or development dependency outside the agreed stack, including dependencies introduced by scaffolding tools. Explain its purpose and alternatives. Check official documentation for the installed versions when necessary.

## Code quality and UX

- Use kebab-case for project file and directory names, including components, hooks and tests. Preserve dot suffixes such as .test.tsx and .stories.tsx, standard filenames such as README.md and AGENTS.md, and names required by tooling. Use PascalCase for React components and types, camelCase for functions, hooks and variables, and UPPER_SNAKE_CASE for global constants.

- Enable strict TypeScript. Prefer unknown with narrowing over any. Justify assertions. Never silence compiler, lint or test failures to pass checks.
- Use function components and hooks. Keep state near its consumers, derive values during render and avoid speculative memoization. Separate data access from presentation.
- Prefer simple solutions, avoid repetition and premature abstractions, and remove dead or commented-out code. Keep unrelated refactors out of scope. Use ESLint and Prettier.
- Target WCAG 2.2 AA and responsive layouts. Use semantic markup, accessible names, full keyboard access and visible focus. Manage dialog focus on open, during interaction and on close. Provide a red alarm indicator with a meaningful non-color cue and accessible text.
- Handle loading, empty, error and success states. Provide inline validation, prevent duplicate submissions and report save outcomes. Format readable dates with Intl and preserve calendar dates across time zones.

## Testing

- Colocate a dedicated *.test.tsx file with every UI and application component, including unchanged shadcn/ui components. Use Vitest and React Testing Library. Verify observable public behavior with accessible queries. Avoid duplicating primitive internals or relying solely on snapshots.
- Unit-test logic, mapping and validation. Use MSW for API integration tests. Cover failure paths, loading and empty states where relevant. Include a regression test with every bug fix.
- Enforce minimum coverage of 80% for lines, statements and functions and 75% for branches. Include untested production source. Exclude generated OpenAPI types, configuration and type declarations.
- Keep Cypress E2E flows deterministic and independent with cy.intercept() and synthetic fixtures. Cover reads and edits without writing to the shared API. Keep optional live smoke tests separate, explicitly invoked and read-only. Standard checks must work without real credentials.

## Delivery workflow

1. Obtain user approval of the overall plan. For each feature, present its goal, acceptance criteria, small tasks and verification approach. Wait for explicit approval of the breakdown before implementation. Split large changes into independently reviewable features.
2. Inspect Git status and remote branches. Preserve user changes and resolve overlapping work with the user. Start feature/<feature-name> from updated develop. If develop is missing, agree on bootstrap first. Never commit directly to main or develop or force-push without explicit authorization.
3. Keep each feature independent, self-contained, separately testable and reversible. Iterate one task at a time. Include tests and relevant documentation, run focused checks and create one atomic Conventional Commit per completed task. Never commit WIP. Use Husky with lint-staged for pre-commit checks and commitlint for commit messages.
4. Before opening a PR, review the entire diff and verify acceptance criteria, applicable UX and accessibility requirements, documentation and absence of secrets. Run workspace-wide lint, format checks, type checking, all existing and new unit, component, integration and Cypress tests, coverage gates and the production build. Report failures or unavailable checks accurately. Resolve failures before opening the PR.
5. After successful verification, push the feature branch and open a GitHub PR targeting develop. Summarize scope, test evidence and remaining risks. Use GitHub Actions with standard Linux runners on PRs to develop and main. Require successful checks before merge. Use only free resources.
6. Stop until the user explicitly approves this PR at its current head. If the user is also the PR author, obtain explicit approval in conversation for that revision. Reconfirm after changes. Never infer approval from green checks or bypass GitHub protections. After approval and successful checks, merge using a merge commit, verify the merge and only then start the next feature.
