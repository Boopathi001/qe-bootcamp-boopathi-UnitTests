# Claude Code workflow — ShopNest

How this repo's `.claude/` setup works, and how to use it day to day. If you're new to Claude Code itself, see `/help` inside a session first — this doc only covers what's specific to this project.

## What's here

```
.claude/
  standards/                     Verified ShopNest conventions the dev agents read before touching code
    coding.md
    testing.md
    language-framework.md
  agents/                        The dev agents (see table below)
  commands/                      Slash commands
    implement-story.md           Pre-existing: implement a qa-shared story end to end
    write-unit-tests.md          Pre-existing (renamed from dev-unit.md): write/run/report unit tests for a scope
    plan-feature.md              New: analyze + design, checkpoint before coding
    raise-pr.md                  New: review the working tree, then commit/push/PR on confirmation
    review-pr.md                 New: review an already-open GitHub PR
    implement-change.md          New: triage/design/implement/review/PR for a bug or ad-hoc change (not a story)
  hooks/
    guard-protected-paths.js     Blocks edits to secret/credential files (see below)
  settings.json                  Wires the hook in; do not remove the "hooks" block
```

This `.claude/` setup was ported in from another project's agent/command/hook library and adapted to ShopNest's actual stack and conventions (see `standards/*.md` for exactly what was verified). It is **not** a copy of that project's files — ShopNest has no database, no multi-tenancy, no SpurQuality integration in these commands, and a much flatter architecture, so the agents and commands were rewritten against what's actually here.

## The dev agents

Defined in `.claude/agents/`, available in any Claude Code session on this repo via the `Task` tool (invoke one explicitly — "use dev_triage on this" — or describe your situation in plain language and let Claude pick).

| Agent | Use it when... |
|---|---|
| `dev_triage` | You have a bug report/failing test/stack trace and don't know the cause yet |
| `dev_analyze` | You need a baseline understanding of existing code before designing a change |
| `dev_design` | Requirements are known; you need an options/tradeoffs/recommendation writeup before coding |
| `dev_generate_code` | A design is approved and you're ready to implement |
| `dev_heal` | The fix is already scoped (from triage, review, or a failing test) — just apply it |
| `dev_code_review` | Code just got written/changed and needs a pre-merge review (correctness/security/best-practice) |
| `dev_architecture_review` | Same diff, different lens: does it follow ShopNest's routes/utils/data split, client conventions, and the `data-testid` convention |
| `dev_impact_analysis` | You need to know what breaks if a change ships (callers, tests, consumers, across `server/` and `client/`) |
| `dev_dependency_check` | Periodic or pre-release scan of `server/package.json` and `client/package.json` for vulnerable/outdated packages |
| `dev_release_notes` | Cutting a release, need notes generated from real git history |

Every agent writes its report under `reports/dev-agents/<agent-kind>/` (archive copy, never overwritten) and `reports/dev-agents/latest/<agent-kind>.html` (convenience copy), alongside this repo's existing `reports/` folder used by `/write-unit-tests`.

## The slash commands

### Pre-existing
- `/implement-story <STORY-ID>` — read a `qa-shared/story/` story, implement it directly, run `dev_code_review` + `dev_architecture_review` on the result, raise the PR. The simpler, direct flow for the common case: no `dev_analyze`/`dev_design` chaining or design checkpoint, since the story itself is the design. (Updated by this work to add the review-agent step — see below.)
- `/write-unit-tests <scope> [STORY-ID]` — write/run/report unit tests for a PR, branch, file, or your uncommitted changes. (Renamed from `/dev-unit`.)

### New, chaining the ported dev agents
- `/plan-feature <description or STORY-ID>` — `dev_analyze` → `dev_design`, then stops for design approval. No code written. For a plain story, it will point you at `/implement-story` instead unless you specifically want a design checkpoint first.
- `/raise-pr` — reviews the current working tree with `dev_code_review` + `dev_architecture_review`, loops `dev_heal` on anything you want fixed, then — on your explicit confirmation of the base branch — commits, pushes, and opens the PR itself.
- `/review-pr <PR# or URL>` — fetches an already-open GitHub PR, runs it through the same two review agents, and gives an explicit merge/hold call. Never merges or comments without asking first.
- `/implement-change <bug or ad-hoc request>` — the end-to-end pipeline (triage or analyze+design → **checkpoint** → generate code → review → **checkpoint** → commit/push/PR) for something that is *not* a tracked `qa-shared/` story. Hands off to `/implement-story` if it turns out one exists.

**The checkpoints are intentional, not a limitation.** A design that's wrong wastes implementation time; a push to the wrong branch is hard to undo cleanly. Both are shown to you before anything is written or sent.

## The guard hook

`.claude/hooks/guard-protected-paths.js` runs automatically before every `Write`/`Edit`/`MultiEdit` in any session on this repo. It blocks editing:
- `.env` files anywhere
- `.mcp.json` and `.vscode/mcp.json` (both hold a live SpurQuality credential and are already gitignored for that reason)
- `*.pem`, `*.key`, `license*.json` files

**This hook does not block git commands.** Unlike some other projects' guards, ShopNest's own commands (`/implement-story`, `/raise-pr`, `/implement-change`) commit, push, and open PRs themselves once you've explicitly confirmed — that's this project's chosen workflow, so the hook was adapted to not fight it.

If you genuinely need to touch a protected path, do it yourself outside Claude Code.

## Standards docs — why they matter

`.claude/standards/*.md` are not aspirational style guides — they were written by scanning ShopNest's actual `client/` and `server/` code (Oct 2026), including what's deliberately absent (no ESLint/Prettier on either side, no database, no state-management library on the client, no controller/service/repo layering on the server). The dev agents read these before proposing code, so generated code matches what's actually here instead of importing patterns from a bigger production app.

If the stack changes (a linter gets added, a new sub-project appears, the mock auth gets replaced with something real), **update the relevant `standards/*.md` file** — otherwise the agents keep working from stale facts.

## FAQ

**Do I have to use the slash commands?** No — describing your task in plain language works too; Claude will pick the right agent(s). The commands just save typing for the common flows.

**Which command do I use for a story?** `/implement-story` for the normal case. `/plan-feature` first if you specifically want a design reviewed before anything is coded.

**Something in `standards/` is wrong or outdated — what do I do?** Edit the file directly (it's just markdown) and mention the correction in your PR. No special process needed.
