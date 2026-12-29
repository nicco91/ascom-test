# Optional agent setup

Use a current Node.js installation with npm and npx, Git and pnpm. Run from the repository root:

```sh
pnpm setup:agent
```

Without pnpm, run `node scripts/setup-agent.mjs`. The first run needs HTTPS access to GitHub. Repeat runs verify existing files offline. These tools are optional for building and testing the app.

## Skills

The installer retrieves React Best Practices and Web Design Guidelines from [Vercel](https://github.com/vercel-labs/agent-skills) and shadcn from [shadcn/ui](https://github.com/shadcn-ui/ui). It checks the pinned Git revisions and SHA-256 digests of the skill files. Local copies under `.agents/skills/` are ignored by Git.

A mismatch stops setup without replacing the affected directory. Inspect local changes and move the directory outside the project before reinstalling. To upgrade, review the upstream diff, update the commit and expected hashes in the installer and test a fresh installation before opening a PR.

## Codex MCP servers

Review `.codex/config.toml` before trusting the project. Codex launches Context7 for library documentation and shadcn for registry queries via npx. First startup requires npm registry access. Run `codex mcp list` in the trusted project to verify both entries. Start a new session if necessary.

Keep credentials in local environment variables. Never include credentials or patient records in tool requests. The MCP configuration is shared so collaborators can use the same server versions without copying personal settings.
