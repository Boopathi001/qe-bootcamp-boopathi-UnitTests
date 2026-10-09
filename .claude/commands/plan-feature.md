---
description: Analyze then design an approved plan for a new feature or change in ShopNest, chaining dev_analyze and dev_design, before any code is written
argument-hint: <feature description or STORY-ID>
allowed-tools: Task, Read, Grep, Glob, Bash, AskUserQuestion
---

# Plan a feature (ShopNest)

Chains this repo's `dev_analyze` and `dev_design` agents to turn a feature request into an approved design, without writing code yet.

## Input

Feature request or story id: `$ARGUMENTS`. If it's a story id (e.g. `SHOP-ST-018`), read `qa-shared/story/<STORY-ID>.md` first and use its acceptance criteria as the requirement text for both agents below. If empty, ask which feature or story to plan.

**If the request already names a specific, narrow file/function fix rather than a feature** (e.g. "the coupon check accepts negative quantities"), say so and suggest `dev_heal` instead of this chain — a design pass for a one-line fix is overkill.

**If this is a full story from `qa-shared/story/` with no unusual ambiguity**, mention that `/implement-story` already covers the common case end-to-end (read story → implement → raise PR) without this design checkpoint, and ask whether the user wants the lighter `/implement-story` flow instead or specifically wants a design reviewed first (question 1, options: "Use /implement-story directly" / "Plan the design first, implement after"). Proceed with this command only on the second answer, or when there's no story (an ad-hoc feature request).

## Steps

1. Run the `dev_analyze` agent (via `Task`, `subagent_type: dev_analyze`) against the module/area this feature touches (`server/` and/or `client/`) to get a baseline: entry points, coupling, existing test coverage, open questions. Skip this step only if the area was already analyzed earlier in this session.
2. Run the `dev_design` agent (via `Task`, `subagent_type: dev_design`) with that baseline plus the feature request/story, to produce a written design: problem statement, options with tradeoffs, a recommendation, route/data/UI impact, risks, and a testing strategy — grounded in `.claude/standards/coding.md`, `.claude/standards/testing.md`, `.claude/standards/language-framework.md`.
3. Present the design to the user for approval before any implementation. Point them at the full report path the agent printed (`reports/dev-agents/design/<timestamp>-<slug>.html`). Do not call `dev_generate_code` in this command — that happens in a separate step once the user signs off, either by asking directly or via `/raise-pr` once code exists.

## Final message to the user

- The requirement as understood (one line).
- The recommended option and the one-line reason (from `dev_design`'s chat output).
- Open questions, if any, from `dev_analyze`.
- Report path.
- Next: "Once you approve this design, ask me to implement it (`dev_generate_code`), then run `/raise-pr`."

## Hard rules

- No MCP tools. No SpurQuality.
- Do not write or edit any source file in this command — `dev_analyze` and `dev_design` are both read-only by their own definition.
- Never proceed to implementation without explicit approval of the design.
