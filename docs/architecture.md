# Architecture decisions

These decisions describe the approved target. See [implementation status](implementation-plan.md) for what exists today.

| Decision | Rationale | Alternative and trade-off |
| --- | --- | --- |
| React SPA with Vite and a local proxy | Keep Basic Auth on the development server and make same-origin requests from the browser. | Next.js route handlers could support deployment. A static Vite build needs a separate proxy to provide equivalent behavior. |
| pnpm workspace with apps/web and packages/ui | Keep patient logic in feature modules and reusable UI independent. Share versions through the catalog. | A single package needs less configuration but provides a weaker boundary. |
| Tailwind, shadcn/ui, Lucide and Storybook | Reuse accessible primitives, semantic tokens and documented component states. | Custom primitives increase maintenance. Copied components still need tests and updates. |
| TanStack Table and Query | Separate grid behavior from remote data and refresh stale records after updates. | Handwritten state would reduce dependencies but require custom sorting, caching and synchronization. |
| React Hook Form and Zod | Keep form state and runtime validation explicit. | Native validation needs less setup but offers less control over shared rules and error messages. |
| openapi-typescript and openapi-fetch | Type requests against the published API contract. | Manual types avoid generation but can drift. Regenerate after schema changes and verify runtime assumptions. |
| Vitest, Testing Library, MSW and Cypress | Exercise component behavior and complete flows with deterministic data. | Mocks can diverge from the service. Separate read-only smoke tests can verify connectivity without changing shared records. |

## Request boundary

The browser calls a local API path. Bind Vite to loopback, restrict the proxy to the approved HTTPS upstream and verified routes and methods, and inject credentials only on the server. Keep secrets out of client variables, logs and fixtures. A proxy alone does not provide end-user authorization. Revisit access control before any deployment.
