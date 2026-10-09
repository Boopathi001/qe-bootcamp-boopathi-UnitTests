# ShopNest — orientation for Claude Code

A small demo e-commerce app (Demoblaze-style): `server/` is an Express API backed entirely by in-memory data (no database — everything resets on restart), `client/` is a React + Vite frontend. See `README.md` for how to run it and `docs/FRS_PRD.md` for the product spec.

This file is hard rules and pointers, not a tutorial. Full detail lives in `.claude/standards/` and `.claude/README.md` — read those before assuming a convention, don't guess from a bigger production app you've seen elsewhere.

## Structure, in one line each

- `server/` — Express, flat `routes/ → utils/ → data/` (no controllers/services/repos/models, no ORM). `npm test` runs vitest+supertest.
- `client/` — React 18 + Vite, plain `useState`/`useEffect` (no Redux/Context store), one global `index.css` (no Tailwind/MUI). `npm test` runs vitest+Testing Library.
- `qa-shared/` — committed stories (`story/`), generated API specs (`api-doc/`), and unit-test records (`tests/`), read/written by `/implement-story` and `/write-unit-tests`.
- `reports/` — generated HTML/JSON reports from `/write-unit-tests` and the `dev-reports/dev-agents/*` ported agents. Never hand-edit; always regenerated.
- `.claude/` — agents, commands, hooks, standards. See `.claude/README.md` for the full map.

## Hard rules

- **No MCP tools, no SpurQuality, no RAG.** Every command and agent under `.claude/` is local-only by design, even though `.mcp.json`/`.vscode/mcp.json` exist in this repo for other (non-Claude-Code) tooling. Don't reach for them from a `dev_*` agent or slash command.
- **`.env`, `.mcp.json`, `.vscode/mcp.json`, `*.pem`, `*.key`, `license*.json` are edit-blocked** by `.claude/hooks/guard-protected-paths.js`. If one genuinely needs to change, do it outside Claude Code.
- **Git is not blocked.** Unlike some projects, this repo's own commands (`/implement-story`, `/raise-pr`, `/implement-change`) commit, push, and open PRs themselves — but only after an explicit checkpoint/confirmation from you, never speculatively. Never `git add -A`/`git add .`; stage only the files that belong to the change in hand.
- **Every interactive or asserted element in the client gets a `data-testid`** (kebab-case, scoped to the page/feature — see `pages/Orders.jsx` for the reference shape). A separate UI automation framework outside this repo locates elements this way; a missing one fails silently elsewhere, not here.
- **Don't invent infrastructure that doesn't exist.** No linter is configured on either side — don't propose `npm run lint`. No database — don't design around persistence surviving a restart without saying so explicitly. The mock `Bearer mock-token-<id>` auth is intentionally not real security.
- **Implement only what's asked.** No refactors, renames, or "cleanup while in there" bundled into an unrelated change — flag it for a separate pass instead.

## Workflow entry points

See `.claude/README.md` for the full table of agents and commands. Short version: `/implement-story <STORY-ID>` for a tracked story, `/write-unit-tests` for tests, `/implement-change` for an untracked bug/ad-hoc request, `/plan-feature` when you want a design checkpoint before any code, `/raise-pr` / `/review-pr` around the PR itself.

## If something here goes stale

This file and `.claude/standards/*.md` were written by reading the actual code (verified 2026-10-08). If the stack changes — a linter gets added, a database shows up, the mock auth gets replaced — update the relevant file in the same PR that makes the change, rather than leaving Claude Code working from stale facts.
