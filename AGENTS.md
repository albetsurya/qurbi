<!-- agent-skill-kit:start -->
## Agent Skill Kit
- Setup and verification: [docs/agent-skills.md](docs/agent-skills.md). If a relevant skill is not installed, ask before running a network bootstrap.
- Read the project's existing rules first. Use the skills in `.agents/skills/` only when relevant.
- For a consequential or ambiguous design, use `grill-with-docs` (with `grilling` and `domain-modeling`); use `grill-me` for reasoning without saving project docs. Do not change architecture docs unless requested by the task.
- For new framework or library APIs, query Context7 with the dependency and version in the lockfile. Only send generic technical search queries, not private code, account information, or credentials. If unavailable, use version-matched official docs and state that fallback.
- For web UI (web profile only), apply the project's existing Anti-Slop and design rules first. Use `better-interface` for an evidence-based screen review and `interface-review` for a scoped change review. Use `transitions-dev` only for motion that communicates state; honor reduced motion and keyboard use.
- Skills don't authorize external commands, pushing, merge, deployment, or actions outside the task. Never remove the project's other instructions.
<!-- agent-skill-kit:end -->
