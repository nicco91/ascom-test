# Patient management SPA

A frontend engineering exercise for browsing patient records, identifying parameter alarms and editing demographic details.

## Current status

The repository contains the project documentation and development rules. The pnpm workspace has not been scaffolded yet. There are no install, development, Storybook, build or test scripts to run at this revision.

## Local development and testing

The planned React and TypeScript app runs locally through Vite. Its development proxy will read Basic Auth credentials from ignored local configuration. Never put credentials in browser variables or commit the original assignment.

The UI package will provide Storybook examples. Vitest and Cypress will use synthetic data without credentials. Live read-only smoke tests will be optional. Verified prerequisites and commands will be added alongside the corresponding scripts.

## Project guide

- [Requirements and acceptance criteria](docs/requirements.md)
- [Architecture and trade-offs](docs/architecture.md)
- [Implementation status and approvals](docs/implementation-plan.md)
- [Contributor and agent instructions](AGENTS.md)

## Optional agent setup

With Node.js, Git and pnpm installed, run `pnpm setup:agent` to install or verify the three project skills. See [Agent setup](docs/agent-setup.md) for prerequisites, optional MCP recommendations and troubleshooting. This step is optional for application development.
