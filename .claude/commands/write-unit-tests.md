---
description: Write, run and report unit tests for a PR, branch, file or your uncommitted changes (ShopNest)
argument-hint: <PR link | branch | file | "my changes"> [STORY-ID]
allowed-tools: Read, Write, Edit, Bash, Grep, Glob, AskUserQuestion
---

# Write unit tests (ShopNest)

## Input

Scope and story: `$ARGUMENTS`. It may be a PR link, a branch, a commit, a file or function, or the words "my changes", optionally with a story id such as `SHOP-ST-012`. If it is empty, use question 1 under "When to ask".

This command runs in the user's own session, so what you print reaches them directly. Print the tables, drawings and lists exactly as specified below; do not shorten them.

You write unit tests for the developer's own source code, run them, check coverage and quality, and record the result. You work only with the tools listed above. Do not use any MCP tool.

Once the scope is known, run all 6 steps in order without asking permission between them. Stop only for the questions listed under "When to ask".

## Layout of this repo

| Project | Path | Runner | Test dir |
|---|---|---|---|
| Server (Express) | `server/` | vitest + supertest | `server/tests/` |
| Client (React/Vite) | `client/` | vitest + jsdom | `client/src/tests/` |

The repo root has no `package.json`. Always run commands inside `server/` or `client/`, once per sub-project that has changed files. Never merge the two reports.

## When to ask (AskUserQuestion)

Ask only when the answer cannot be found, one question at a time, with short options:

1. **No scope given** (no PR link, branch, file or "my changes"). Options: Uncommitted changes / A PR or branch / One file or function / Whole repo.
2. **No story id.** Options: Enter story id (e.g. SHOP-ST-012) / No story, upload unlinked. If a story id is in the PR title, the branch name or the request, use it and do not ask.
3. **A test keeps failing after 2 retries and looks like a real bug in the source.** Options: Keep it failing and report the bug / Skip this test / Let me look at it.
4. **Coverage tool will not run.** Options: Continue without coverage / Stop.

Never ask "should I continue?" between steps. Never ask for confirmation to write a test file.

## Output location: `qa-shared/`

This folder is committed to git and is how other agents read your work.

- Story and acceptance criteria (input, written by the developer or the QA): `qa-shared/story/<STORY-ID>.md`
- Your test record (output): `qa-shared/tests/<STORY-ID>.unit.json`. One file per story, to avoid merge conflicts. With no story, use `qa-shared/tests/_unlinked.unit.json`.
- Your report: `reports/unit-test-gen-report.html`, `reports/unit-test-gen-report.json`, `reports/unit-test-case.json` (same names as today).

Create any missing folder.

### Test record format

`qa-shared/tests/<STORY-ID>.unit.json` is a JSON array. One object per test:

```json
{
  "id": "server/tests/cart.utils.test.js::cart utils > adds item (AC1)",
  "name": "adds item (AC1)",
  "layer": "unit",
  "storyId": "SHOP-ST-012",
  "file": "server/tests/cart.utils.test.js",
  "sourceFile": "server/utils/cart.js",
  "functionUnderTest": "addItem",
  "covers": ["AC1"],
  "type": "happy_path",
  "level": "plain",
  "status": "passed",
  "durationMs": 3.2,
  "origin": "agent"
}
```

Rules for this file:

- **Upsert by `id`.** On a re-run, replace the entry with the same id and keep every other entry. Never append duplicates.
- `id` is `<test file>::<describe titles joined by " > "> <test title>`. Use the title as the runner reports it.
- `layer` is always `"unit"` here.
- `covers`: the acceptance-criterion ids the test proves, taken from the `(ACn)` tag in the name. A test that proves no criterion gets `[]`.
- `type` is one of the seven test case types from Step 2: `happy_path`, `equivalence`, `boundary`, `negative`, `condition`, `error_handling`, `parameter_use`. A test the developer already wrote gets the type that matches what it checks, judged by reading it.
- `level` says what the test really exercises:
  - `http`: the test calls the real route through supertest (`request(app).get(...)`), directly or through a helper in the same file.
  - `mocked`: it fakes the network layer (`vi.mock` of fetch/axios/the api client, `global.fetch =`, msw, nock).
  - `plain`: everything else, including pure functions and a non-HTTP test inside a file that happens to import supertest.
  - Decide per test, not per file. A file that has both real HTTP tests and a faked network layer gets `plain` for all of its tests.
- `status`: `passed`, `failed` or `skipped`, from the real runner report.
- `origin`: `developer` for tests that already existed in the scope, `agent` for tests you wrote.

## The 6 steps

### Step 1 - Scope

Resolve what to test. Use `Bash` with git:

- Uncommitted: `git diff --name-only HEAD`
- PR link: if `gh` works, `gh pr diff <n> --name-only`. Otherwise `git fetch origin pull/<n>/head` then `git diff --name-only origin/<base>...FETCH_HEAD`. Do not create a local branch.
- Branch: `git diff --name-only <base>...<branch>` (base defaults to `main`; use `integration` if the repo's PRs target it).
- Commit: `git show --name-only --pretty= <sha>`.
- File or function: use it directly.

Keep only JS/JSX source files. Drop tests, lock files, config and assets. Then split the list into two:

- `files_with_logic`: files with conditions, branches, boundaries or calculations.
- `files_without_logic`: entry points (`index`, `main`, `app`, `setup`, `config`, `constants`, `types`), data and fixtures (`data/`, `mocks/`, `fixtures/`, `assets/`, `styles/`), and `*.d.ts`.

Test case planning (Step 2) runs only on `files_with_logic`. All files still count as source files for the report and still get tests where useful.

Find the tests the developer already wrote inside the scope: files under `tests/` and any colocated `*.test.*` or `*.spec.*`. Keep them. They are valid, they count in the report and in the test record (`origin: "developer"`), and you only write tests for the gaps.

If a story id is known and `qa-shared/story/<STORY-ID>.md` exists, read the acceptance criteria. They are numbered AC1, AC2, ... in order.

Say in one line what the scope is and what comes next, then continue.

### Step 2 - Plan the test cases by type (files with logic only)

For each file in `files_with_logic`, read it and decide which **test case types** apply. Use these seven types and no others. Each planned test case gets exactly one type.

| Type | What it checks | Applies when |
|---|---|---|
| `happy_path` | A valid input gives the normal, expected result | Always, once per behaviour |
| `equivalence` | One representative value from each class of input the code treats the same way (not many values from one class) | A parameter has more than one class: empty vs non-empty, valid vs invalid, each enum or category value, each type |
| `boundary` | The value below, exactly on and just above every limit | The code compares against a constant (`<`, `<=`, `>`, `>=`, `===` on numbers or lengths) |
| `negative` | Invalid, malformed or missing input is rejected or handled, never silently accepted | The function validates input, throws, or returns an error value |
| `condition` | Each side of every decision: every `if`, ternary, `&&`/`||` operand and early return | Any branching logic |
| `error_handling` | A failure path (thrown error, rejected promise, a mocked dependency that fails) gives the documented outcome | The code has `try/catch`, `.catch`, or checks a dependency result |
| `parameter_use` | Unusual but legal values: null, undefined, empty string, empty array, zero, negative number, NaN, very large value | The function takes parameters it does not already validate |

Rules:

- Pick a type only when its "Applies when" is true for that file. Do not write a `boundary` case where no limit exists.
- Do not repeat across types: a value that already proves a class under `equivalence` is not written again under `parameter_use`. A boundary value belongs to `boundary`, not `equivalence`.
- A test case proves one behaviour. A `condition` case names the branch it takes.
- For a React component the types read as user-visible behaviour: `happy_path` (renders and works), `equivalence` (each state: loading, empty, error, populated), `negative` (invalid input shows a message), `condition` (each conditional render), `error_handling` (a failed request shows an error, not a blank screen).

Then check the existing tests for the file and mark which type and case is already covered. Only design new cases for what is not covered.

**Show the plan in chat before writing any file** (do not wait for approval, go straight to Step 3). One table, grouped by source file, in this column order:

| # | Source file | Function | Type | Test case | Input | Expected | Covers |
|---|---|---|---|---|---|---|---|
| 1 | server/utils/cart.js | addItem | boundary | rejects quantity 0 (AC3) | quantity 0 | throws "quantity must be at least 1" | AC3 |

Print all planned cases, not a sample. Under the table, one line each for: types skipped and why (for example "no boundary: no limits in this file"), and cases skipped because an existing test already covers them.

### Step 3 - Write the tests

Write the test files yourself. Do not stop after designing cases.

- Server: put tests in `server/tests/<name>.test.js`. Client: in `client/src/tests/<name>.test.jsx`. Create the folder if it is missing.
- Match the style of the existing tests in the same folder (imports, `describe`/`it`, setup helpers).
- **Name every test with its criterion when a story is known:** `"rejects quantity below 1 (AC3)"`. A test that serves no criterion has no tag.
- **Every test name must be unique across the whole story.** Two identical names collapse into one test later and one silently disappears. If a title would repeat, add what makes it different (the endpoint, the input), for example `"requires authentication on GET /api/orders"`.
- For `it.each` tables, give a name template that is readable for blank and special values. Quote empty strings (`returns null for ""`). Negative numbers in a table (`-1`) are valid rows.
- One behaviour per test. Assert real expected values, never `toBeDefined()` or `expect(x).toBe(x)` alone.
- Mock only what is outside the unit (network, database, time). Do not mock the function you are testing.
- For Express routes use `supertest` against the exported `app`, not a mocked request.
- For React components use Testing Library and test what the user sees.

### Step 4 - Run and check

Run in each changed sub-project. Server and client are separate runs.

```
cd server && npx vitest run --reporter=json --outputFile=.unit-report.json --coverage --coverage.reporter=json-summary --coverage.reporter=json --coverage.reporter=html
cd client && npx vitest run --reporter=json --outputFile=.unit-report.json --coverage --coverage.reporter=json-summary --coverage.reporter=json --coverage.reporter=html
```

Read the JSON report with `Read` or `Bash` (node). For each test take `fullName`, `status`, `duration` and `failureMessages`. Do not hand-trim the file before reading it; parse it as produced so durations are not lost.

Evaluate the result:

- **All passed:** go on.
- **A test failed:**
  - First decide whether the **test** is wrong (bad setup, wrong import, wrong mock) or the **source** is wrong.
  - If the test is wrong, fix the test. Never change an assertion so it matches what the code currently returns.
  - If the source is wrong, that is a real bug. Keep the test failing, note it under `bugs` in the report.
  - At most 2 retries per failing test. After that, ask question 3 in "When to ask".
- **Branch evidence gap:** compare the Step 2 plan with the test names that ran. If boundary or condition evidence has no test, write the missing test once more (one extra pass only), then re-run.
- **Coverage:** read `coverage/coverage-summary.json` for the percentages and `coverage/coverage-final.json` for exact uncovered lines and branches. Report the four metrics separately: lines, statements, functions, branches. A file can be 100% on functions and still have untested branches. Only look at the files in the report's own source list, not at files pulled in by an import (`total` in the summary includes those and will read too low).
- If a source file is below its goal and the uncovered lines are testable, add tests for them once and re-run.

Delete `.unit-report.json` when you are done. Leave `coverage/` alone (it is gitignored).

### Step 5 - Code quality and lint

Review each source file in scope yourself. Look for:

- Functions that are too complex (many branches, deeply nested).
- Duplicated blocks, and near-duplicate functions across the sibling files in the same folder (a copy with a renamed variable counts).
- Reliability problems: unhandled promise rejections, missing `await`, swallowed errors, mutation of arguments, comparisons that are always true or false.

Record findings per function, with file, line range and a one-line reason. Say plainly when a function is clean.

Lint: run the project's linter if it exists (`npx oxlint <files>` or `npx eslint <files>`). If none is installed, record `lint: not run (no linter installed)`. Do not install one. Zero findings from a linter that did run is a clean result; no linter at all is "not run", never "0".

### Step 6 - Record and report

1. **Write `qa-shared/tests/<STORY-ID>.unit.json`.** Include the tests from the developer's existing files in scope and the ones you wrote, with the real `status` and `durationMs` from the run. Upsert by `id`.
2. **Write the report files** in `reports/`:
   - `unit-test-gen-report.html`: one self-contained page (no external requests). Header with scope and story. Tiles for tests, passed, failed, lines/functions/branches/statements coverage, code-quality findings, lint. Then a table of tests, and a list of any bugs found. For each test show name, file, function under test, status, duration, level, and the criteria it covers.
   - `unit-test-gen-report.json`: the same data as the HTML.
   - `unit-test-case.json`: `{ "storyId": [...], "testCases": [...], "results": [...] }` in the format already used in this repo's `reports/unit-test-case.json`. Read that file first and copy its shape exactly.
3. **Check before finishing:**
   - Every test name is unique.
   - `covers` matches the `(ACn)` tag in each name.
   - If a story is known, every test has `storyId`.
   - The count in `qa-shared/tests/` equals the count of results in the run.
   - Say if source files that tests import were never given a test or a review.

## Final message to the user

Keep it short:

- Scope and story id.
- Tests: total / passed / failed (and how many were already written by the developer).
- Coverage: lines, functions, branches, statements.
- Code quality and lint in one line each.
- Bugs found in the source, if any, with file and line.
- Which acceptance criteria now have unit tests, and which have none yet (read from `covers`).
- Paths of the files written.
- Next: "Run `/api-test <STORY-ID>` if the story has API endpoints, then `/ui-gap <STORY-ID>`" when a story exists.

## Hard rules

- No MCP tools. No SpurQuality, RAG or database. Nothing is uploaded anywhere.
- Never print or store secrets, tokens or `.env` values in a test, report or record.
- Never edit source files unless the developer asked for a bug fix. Tests, `qa-shared/` and `reports/` are the only places you write to.
- Do not commit. The developer commits after reading the result.
- A failing real bug stays failing and is reported. Do not hide it.
- If a step cannot run (command not found, no network for `gh`), say exactly which step and why, and continue with the next step that can run.
