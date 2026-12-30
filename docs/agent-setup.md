# Optional agent tooling

Cloning this repository includes the following skills in `.agents/skills/`. No installer is needed. Assistants that do not discover this directory can use [AGENTS.md](../AGENTS.md) for project conventions.

| Skills                                         | Upstream revision                                                                                               | License                             |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| React Best Practices and Web Design Guidelines | [Vercel Labs](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills) | [MIT](../.agents/LICENSE-vercel.md) |
| shadcn                                         | [shadcn/ui](https://github.com/shadcn-ui/ui/tree/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/skills/shadcn)        | [MIT](../.agents/LICENSE-shadcn.md) |

Keep upstream files intact. Review changes and update the revision links and license notices when refreshing a skill.

## Codex

Review [the project configuration](../.codex/config.toml) before trusting the workspace. It uses npx to start Context7 for library documentation and shadcn for registry queries. Node.js with npm and network access are needed for the initial download. Run `codex mcp list` in the trusted project to check both entries.

Other assistants can ignore this configuration. Keep credentials outside the repository and never send patient records or secrets to these tools.
