# Optional agent setup

Use a current Node.js installation with npm and npx, Git and pnpm. Run from the repository root:

```sh
pnpm setup:agent
```

Without pnpm, run `node scripts/setup-agent.mjs`. The first run needs HTTPS access to GitHub. Repeat runs verify existing files offline. These tools are optional for building and testing the app.

## Skills

The installer retrieves React Best Practices and Web Design Guidelines from [Vercel](https://github.com/vercel-labs/agent-skills) and shadcn from [shadcn/ui](https://github.com/shadcn-ui/ui). It checks the pinned Git revisions and SHA-256 digests of the skill files. Local copies under `.agents/skills/` are ignored by Git.

A mismatch stops setup without replacing the affected directory. Inspect local changes and move the directory outside the project before reinstalling. To upgrade, review the upstream diff, update the commit and expected hashes in the installer and test a fresh installation before opening a PR.

## Using your preferred assistant

The installer only writes skills to `.agents/skills/`. If your assistant does not discover that directory, use its own instructions to register the skills you need. See [AGENTS.md](../AGENTS.md) for shared project conventions.

## Optional MCP servers

Configure these in your preferred client only if useful. The installer does not configure or launch MCP servers.

| Server | Purpose | Tested command |
| --- | --- | --- |
| Context7 | Library documentation | `npx -y @upstash/context7-mcp@4.9.21` |
| shadcn | UI registry searches | `npx -y shadcn@4.24.1 mcp` |

Keep personal settings and credentials local. Never include credentials or patient records in tool requests.
