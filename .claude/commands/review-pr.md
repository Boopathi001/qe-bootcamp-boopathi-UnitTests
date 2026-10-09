---
description: Review an open GitHub PR against this repo's own dev agents, then give an explicit merge/hold call. Never merges, approves, or comments without asking first.
argument-hint: <PR number or URL>
allowed-tools: Task, Read, Grep, Glob, Bash, AskUserQuestion
---

# Review a PR (ShopNest)

Reviews an already-open GitHub pull request end to end: fetches the real branch (not just the diff), runs it through this repo's own review agents, and closes with a merge/hold recommendation.

PR: `$ARGUMENTS` (a number, or a full GitHub PR URL). If empty, ask which PR.

This command owns the PR-specific mechanics only — fetching, framing, the merge call, the comment. It does **not** reimplement bug-finding: all of that is delegated to `dev_code_review` and `dev_architecture_review` (via `Task`), the same two agents `/raise-pr` uses, so a PR review and a pre-commit review never drift out of sync. If a finding category is missing, fix it in those agent files, not here.

## Steps

1. **Fetch.**
   - `gh pr view <n> --json title,body,files,commits,url,headRefName,baseRefName,additions,deletions,baseRefOid`
   - `gh pr view <n> --json comments` **and** `gh api repos/<owner>/<repo>/pulls/<n>/reviews --jq '.[] | {id, user: .user.login, state}'` — check both; existing findings are routinely posted as a plain issue comment, not a formal review.
   - `git fetch origin <headRefName>:pr<n>-review` and work from that fetched branch (`git show pr<n>-review:<file>`, `git grep ... pr<n>-review`) — the unified diff alone misses context a full-file read catches.
   - Check `git merge-base --is-ancestor <baseRefOid> <current tip of baseRefName>` — if false, the base has moved since the PR was opened, and GitHub's diff stat can include unrelated churn. If that happens, scope the review to `git diff <first_commit_sha>~1...<head_sha>` instead and say so.
   - Check the `files` list against `.gitignore` (`git check-ignore`) — an added file this repo's own `.gitignore` excludes (`.env`, `.mcp.json`, `.vscode/mcp.json`, anything matching `*secret*`/`*credential*`) is a strong signal of a force-added secret. Flag this immediately as urgent/rotate-now, separate from the merge call.
   - Any scratch file this step produces goes in the session scratchpad directory, never the repo root.

2. **Review.** Run `dev_code_review` and `dev_architecture_review` (via `Task`) against the fetched `pr<n>-review` branch's changed files (not the local working tree). Read full functions and trace call sites for anything non-trivial rather than stopping at the diff hunk. Verify any claim in the PR description or commit messages against the actual code — a claimed test-pass count is a claim to check, not relay: run the real test command (`cd server && npm test` / `cd client && npm test`, whichever changed) against the fetched branch, ideally in a disposable worktree (`git worktree add <scratchpad-path> pr<n>-review`, run tests, then `git worktree remove <scratchpad-path> --force`).

3. Diff the commit list (`gh pr view --json commits`) against what the PR body's summary actually narrates — call out any commit the description is silent on.

4. **Report, with a merge call.** Use `dev_code_review`'s/`dev_architecture_review`'s own severity format and verdicts. Then close with an explicit call the user can act on directly:
   - No Critical/Medium (or `CONFIRMED` correctness/security/layering/missing-`data-testid`) findings: say so plainly — "safe to merge."
   - Medium/convention-only findings: state whether they're worth a fast follow-up vs. blocking, and let the user decide.
   - Any Critical/CONFIRMED-blocking finding: recommend holding the merge, and say concretely what breaks, under what condition, and how likely that condition actually is.
   State what was verified clean too, not just the risky parts.

## When to ask (AskUserQuestion)

1. **No PR given.** Ask which PR (number or URL).
2. **CHECKPOINT — comment.** Offer to post the findings as a PR comment; do not post automatically. On explicit confirmation: draft PR-comment-ready text (lead with the finding, leave out this command's own internal process narration), post with `gh pr comment <n> --body "$(cat <<'EOF' ... EOF)"` — a plain comment, not a formal `gh pr review` (findings are follow-up notes for the author to triage, even a Critical one, unless the user explicitly asks for a formal review) — and report back the comment URL.

## What this command does not do

- Does not reimplement finding logic — see `dev_code_review`/`dev_architecture_review`.
- Does not merge, approve, or request-changes on the PR — comment only, and only when asked.
- Does not push to the PR branch. If the user separately asks for a fix applied to the PR branch itself: work on the already-fetched `pr<n>-review` local branch, commit, then confirm with the user before pushing — pushing to someone else's branch is shared-state, same confirmation bar as any push.

## Hard rules

- No MCP tools. No SpurQuality.
- Never merge or approve the PR.
- Never comment without the explicit confirmation in the checkpoint above.
