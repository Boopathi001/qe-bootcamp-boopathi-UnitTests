# Testing standards

Verified against the ShopNest codebase directly on 2026-10-08. This project already has a working test setup on both sides, unlike many "verify first" projects — the goal here is to make sure new agents/commands use the real commands and real conventions instead of guessing generic ones.

## Server (`server/`)

**Vitest is wired into `npm test`** (`"test": "vitest run"` in `server/package.json`, config in `server/vitest.config.js`, `environment: "node"`). Run it from inside `server/`:

```
cd server && npm test
```

Coverage: `vitest run --coverage` (v8 provider, configured in `vitest.config.js`, reports to `server/coverage/`, gitignored).

Existing coverage (`server/tests/*.test.js`) mixes **unit tests** (e.g. `cart.utils.test.js`, `orders.util.test.js` against `utils/`) and **route/integration tests via `supertest`** against the exported `app` (e.g. `cart.routes.test.js`, `orders.api.test.js`, `orders.checkout.extra.test.js`) — unlike many codebases, route-level tests already exist here and are a normal, expected level, not a gap to flag. Match whichever shape the file you're extending already uses.

## Client (`client/src`)

**Vitest + jsdom + @testing-library/react is wired into `npm test`** (`client/vite.config.js` sets `test.environment: "jsdom"`, `globals: true`, `setupFiles: "./src/tests/setupTests.js"`). Run it from inside `client/`:

```
cd client && npm test
```

Existing tests (`client/src/tests/*.test.jsx`) render real components with Testing Library and assert on rendered output / `data-testid` elements (see `coding.md` for the `data-testid` convention), not snapshot tests. A few plain-logic files (`orderFormat.test.js`) are tested directly with no rendering. Follow whichever shape matches what you're testing: render + query for a component, plain `expect` for a pure utility.

`npm run build` (Vite) is a separate, cheap syntax/import check worth running after a client change, independent of the test suite.

## When asked to "add tests" for either side

Both sides already have a real, wired `npm test` — don't propose a bespoke invocation. If a story id is involved and this repo's own `/write-unit-tests` command/skill is available, prefer that over writing tests ad hoc, since it also records results to `qa-shared/tests/<STORY-ID>.unit.json` and the `reports/` files other tooling in this repo reads. A `dev_*` agent writing tests as part of a larger change (not the dedicated unit-test command) should still follow the exact conventions above: `server/tests/<name>.test.js`, `client/src/tests/<name>.test.jsx`, matching the describe/it shape and mocking style of the nearest existing file in that folder.
