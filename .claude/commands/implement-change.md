---
description: Triage a bug or ad-hoc change request (not a qa-shared story) and drive it through this repo's dev agent pipeline end to end, stopping only at two checkpoints
argument-hint: <bug description, error/stack trace, or ad-hoc change request>
allowed-tools: Task, Read, Grep, Glob, Bash, AskUserQuestion
---

# Implement a change (ShopNest)

Takes a bug report, failing-test description, or an ad-hoc change request that is **not** a `qa-shared/story/` story, and runs it through this repo's dev-agent pipeline end to end, stopping only at the checkpoints below.

**If this is a tracked story** (a `qa-shared/story/<STORY-ID>.md` file exists, or the request names a story id), use `/implement-story` instead — it already covers that flow directly, without the agent-chaining and design checkpoint this command adds. This command exists for everything that isn't that: a reported bug, a small ad-hoc improvement, a request with no story behind it.

Change: `$ARGUMENTS`. If empty, ask for the bug description or change request.

## Steps

1. **Route by type.** Read the request and decide:
   - **Looks like a bug/failure** (error, stack trace, "X is broken") → run the `dev_triage` agent (via `Task`) with the description/repro. If `dev_triage` says it's a scoped, well-understood fix, go straight to `dev_heal`. If it's more involved, fall through to the design step below.
   - **Looks like a feature/improvement** → run `dev_analyze` (via `Task`) on the affected area (`server/` and/or `client/`), then `dev_design` (via `Task`) using the request as the requirement input.

2. **CHECKPOINT — design approval.** For anything that went through `dev_design` (or a `dev_triage` result you're unsure about), show the plan — pointing at the full report under `reports/dev-agents/` — and stop. Do not proceed to code until the user says to.

3. **Implement.** Run `dev_generate_code` (via `Task`, for features/improvements) or confirm `dev_heal`'s fix (for bugs that went straight there), then `dev_code_review` and `dev_architecture_review` (via `Task`) on the resulting diff — run both, they catch different things. Loop `dev_heal` on any findings the user wants fixed.

4. **Draft, don't send.** Prepare, but do not commit/push yet:
   - A commit message (`feat(<module>): ...` / `fix(<module>): ...`, matching `git log --oneline -10` style) and a PR title/description (summary + test plan), same shape as `/raise-pr`.

5. **CHECKPOINT — commit/push/PR.** Show the drafted commit message and PR description, and ask which branch to raise the PR against (the answer is the confirmation — do not ask a second time). On an answer: stage only the changed files (`git add <each file>`, never `git add -A`), commit, `git push -u origin <branch>`, then `gh pr create --base <chosen branch> --title "..." --body-file <temp file>`. Report back the PR URL.

## When to ask (AskUserQuestion)

1. **No change description given.** Ask for it directly.
2. **CHECKPOINT — design approval** (step 2 above).
3. **A `dev_code_review`/`dev_architecture_review` finding after implementation.** Options: Fix it now (`dev_heal`, scoped) / Leave it and note it in the PR body / Let me look at it myself.
4. **CHECKPOINT — commit/push/PR, with branch choice** (step 5 above).

Never ask "shall I continue?" between any other steps.

## Final message to the user

- The request as understood, and which path it took (triage→heal, or analyze→design→generate).
- Report paths for every agent that ran.
- Findings from the review step and how each was resolved.
- Branch, commit message, and the PR link (or why there is none).

## Hard rules

- No MCP tools. No SpurQuality, no RAG, no database.
- Never commit, push, or open the PR before the checkpoint in step 5 is explicitly answered.
- Never run `git add -A`/`git add .`. Never force-push. Never merge the PR.
- If a `qa-shared/story/<STORY-ID>.md` file turns out to exist for this request, say so and hand off to `/implement-story` rather than continuing here.
