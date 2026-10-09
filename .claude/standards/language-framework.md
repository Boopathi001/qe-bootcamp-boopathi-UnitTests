# Language & framework notes

Stack versions verified 2026-10-08 from each `package.json` — check there before assuming a version if this drifts.

## Server (`server/`)

- Express 4.19.2, plain `cors` + `express.json()` middleware only — no helmet, no rate-limiting, no session store.
- No database. No ORM/driver of any kind. All data lives in `server/data/*.js` as in-memory arrays, reset on every process restart — don't design a feature that assumes data survives a restart without calling that out.
- No JWT/passport/bcrypt. Auth is a mock `Bearer mock-token-<id>` scheme (`utils/auth.js`) — do not treat this as a real security boundary or propose hardening it as if it were production auth; this is a demo app, and `FRS_PRD.md`/`README.md` describe it as such.
- Validation: plain hand-written `if` checks in route handlers. No Joi, no Zod, no express-validator installed.
- Test tooling: `vitest` + `@vitest/coverage-v8` + `supertest`, wired into `npm test`.
- No TypeScript — plain JS (`"type": "module"`, ES modules throughout, `.js` extensions required in relative imports).
- No build step for the server (`npm run dev` runs `node index.js` directly).

## Client (`client/`)

- React 18.3.1 + React DOM 18.3.1 — function components only, no class components.
- react-router-dom 6.26.0.
- No state-management library — no Redux/Zustand/Context-based global store. Plain `useState`/`useEffect` + `localStorage` (see `coding.md`).
- No UI framework — no MUI, no Tailwind, no emotion/styled-components. One hand-written `index.css`.
- HTTP: native `fetch`, wrapped once in `api/client.js`. No axios.
- Build: Vite 5.4.0 (`@vitejs/plugin-react`), dev server proxies `/api` to `http://localhost:5000` (`vite.config.js`).
- Test tooling: `vitest` + `jsdom` + `@testing-library/react` + `@testing-library/jest-dom` + `@testing-library/user-event`, wired into `npm test`.
- No TypeScript — plain JS/JSX.

## Repo-wide

- No root `package.json` — `server/` and `client/` are independent npm projects; always `cd` into one before running its scripts.
- No ESLint/Prettier configured anywhere in the repo (server or client) — don't propose a lint command that doesn't exist.
- `qa-shared/` (stories, generated API specs, unit-test records) and `reports/` (generated HTML/JSON reports) are committed convention folders read/written by this repo's own `/implement-story` and `/write-unit-tests` commands — see those command files for their exact shapes before writing to either folder from a new agent or command.
- `.mcp.json` and `.vscode/mcp.json` are gitignored — they hold a live SpurQuality credential. This repo's own dev-focused commands (`/implement-story`, `/write-unit-tests`, and the ported `dev_*` agents) deliberately avoid MCP/SpurQuality tools; don't reach for them unless a task explicitly calls for the SpurQuality-integrated tooling that lives outside `.claude/`.
