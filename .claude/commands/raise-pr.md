---
description: Review the current diff with dev_code_review and dev_architecture_review, then — on explicit confirmation — commit, push and open the PR
argument-hint: (none — acts on the current working tree)
allowed-tools: Task, Read, Grep, Glob, Bash, AskUserQuestion
---

# Raise a PR (ShopNest)

Prepares the working tree's current changes for a PR, using this repo's `dev_*` agents, then — only after you confirm — commits, pushes, and opens the PR. This matches how `/implement-story` already works in this repo (it commits and pushes itself once you've confirmed the base branch); this command is the equivalent flow for changes that didn't go through `/implement-story`.

This command never stages, commits, or pushes speculatively, and never runs `gh pr create` without the explicit confirmation in step 6.

## When to ask (AskUserQuestion)

One question at a time, short options.

1. **A `dev_*` agent reports a finding.** Options: Fix it now (runs `dev_heal` scoped to that finding) / Leave it and note it in the PR body / Let me look at it myself.
2. **Which branch to raise the PR against.** Options: the remote branches that exist (`git branch -r`), the repository's default branch first and marked Recommended. The answer to this question is the confirmation to commit, push, and open the PR — do not ask a second confirmation after this.

Never ask "shall I continue?" between steps 1-4.

## Steps

1. Run `git status` and `git diff` (working tree + staged) to see what's actually changed. If nothing changed, say so and stop.
2. Run the `dev_code_review` agent (via `Task`) against the diff for correctness/security/best-practice issues, and the `dev_architecture_review` agent (via `Task`) for layering/convention/`data-testid` conformance. Run both before anything is proposed for commit.
3. If either agent reports findings, ask question 1 per finding (or batch similar findings into one ask). For "fix it now", run `dev_heal` (via `Task`) scoped narrowly to that one finding — do not batch unrelated fixes in.
4. Once the diff is settled, draft:
   - A commit message following this repo's existing style: `feat(<module>): <what changed> (<STORY-ID>)` if a story id applies (check the branch name / recent context), otherwise `fix(<module>): <what changed>` / `feat(<module>): <what changed>` as fits. Check `git log --oneline -10` for tone/format.
   - A PR title (under 70 chars) and description (summary + test plan + any findings left unfixed, per this session's standing attribution requirements).
5. Show both drafts to the user.
6. Ask question 2 (which branch to raise the PR against). On an answer:
   - Stage only the files that are part of this change: `git add <each file>`, never `git add -A` or `git add .`. Never stage `.env`, `.mcp.json`, `.vscode/mcp.json`, `node_modules`, `coverage`, or generated files under `reports/dev-agents/` unless the user specifically asked for a report to be committed.
   - Commit with the drafted message.
   - Push: `git push -u origin <current-branch>`. Never force-push.
   - Open the PR: `gh pr create --base <chosen branch> --title "<drafted title>" --body-file <temp file>` (write the body to a temp file in the scratchpad directory). Report back the PR URL.
   - If `gh` is missing or not logged in, or the push is rejected, say exactly what failed and give the commands for the user to run themselves. Do not try another way around it.

## Final message to the user

- Findings from both agents and how each was resolved (fixed / left and noted / user will look).
- Branch, commit message, and the PR link (or why there is none).
- Report paths (`reports/dev-agents/latest/code-review.html`, `reports/dev-agents/latest/architecture-review.html`).

## Hard rules

- No MCP tools. No SpurQuality.
- Never run `git add -A`/`git add .` — stage only the changed files for this PR.
- Never push to a branch other than the current one. Never force-push. Never merge the PR.
- Never open the PR before the user has chosen the base branch in step 6 — that choice is the confirmation, asked exactly once.
- Never hide a finding a `dev_*` agent reported and the user chose not to fix — it goes in the PR body.
