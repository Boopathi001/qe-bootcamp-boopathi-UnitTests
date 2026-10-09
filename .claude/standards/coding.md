# Coding standards

Facts below were verified against the ShopNest codebase directly (client + server) on 2026-10-08. This is a small demo app — don't assume patterns from a larger production codebase apply here; match what's actually in the two folders below.

## Server (`server/`)

Flat, not layered. There is no controller/service/repo/model split and no database — "persistence" is plain in-memory arrays/objects in `server/data/*.js`, reset on process restart.

```
server/
├── app.js                 # Express app: middleware + router mounting (exported, no app.listen here)
├── index.js                # app.listen(), skipped when NODE_ENV=test
├── routes/<domain>.js      # e.g. products.js, auth.js, cart.js, orders.js — Router() per domain, mounted in app.js
├── utils/<domain>.js       # business logic + helpers (cart.js, orders.js, auth.js, reviews.js)
├── data/<domain>.js        # in-memory arrays + accessor functions (getProductById, getOrdersByUser, ...) — this is the "database"
└── tests/*.test.js         # vitest + supertest
```

**Naming**: route and util files are named for the domain (`cart.js`, `orders.js`), not suffixed `Controller`/`Service`/`Repo` — there are no such layers to suffix.

**Routes** (`routes/<domain>.js`): a `Router()` instance per domain file, exported default, mounted under `/api/<domain>` in `app.js`. Routes call `data/` accessor functions and `utils/` helpers directly — there is no separate controller/service indirection to go through. Keep that pattern: don't introduce a controller layer for a new domain, follow the sibling route file.

**Auth**: `requireAuth` middleware (`utils/auth.js`) resolves a user id from `Authorization: Bearer mock-token-<id>` — a mock token scheme, not real JWT verification. Applied per-router via `router.use(requireAuth)` (see `routes/orders.js`), not globally in `app.js`. A new protected route gets this the same way.

**Errors**: no shared error helper. Routes respond directly with `res.status(<code>).json({ error: "<message>" })` for failures and `res.json({...})` for success — no `{success, data, ...}` envelope, no centralized error middleware. Match this exact shape in new routes; don't invent a response envelope.

**Validation**: inline in the route handler (see `cart.js`/`checkout` quantity and coupon checks) — no Joi/Zod/schema library is installed. Validate with plain `if` checks and throw/return a 4xx with a clear message, matching the existing style.

**Business logic**: lives in `utils/<domain>.js` as plain exported functions (e.g. `addToCart`, `calculateTotal`, `applyDiscount` in `utils/cart.js`), not classes. They throw a plain `Error` with a human-readable message on invalid input; routes catch or let it propagate per the sibling route's existing pattern.

**Logging**: `console.log`/`console.error` only (see `index.js`) — there is no Winston/pino logger installed. Don't introduce one for a small change.

**Linting**: **none configured** — no `.eslintrc*`, no `eslint.config.js`, no Prettier config on the server. Don't assume a lint gate exists; match surrounding style by hand.

## Client (`client/src`)

Small, flat, type-based tree — no feature folders, no state-management library.

```
src/
├── App.jsx                 # react-router-dom routes
├── main.jsx                 # ReactDOM root
├── index.css                 # single global stylesheet (plain CSS, no preprocessor)
├── api/client.js             # one file, one `request()` wrapper around fetch + exported per-endpoint functions
├── pages/<Feature>.jsx       # one component per route (PascalCase: Orders.jsx, OrderDetail.jsx, Checkout.jsx, ...)
├── components/<Name>.jsx     # shared/reusable pieces (PascalCase: Stars.jsx, RequireLogin.jsx, ToastHost.jsx, ...)
├── utils/<name>.js           # camelCase helper modules (session.js, orderFormat.js, cartEvents.js, ...)
└── tests/                    # vitest + @testing-library/react
```

**Naming**: component files are **PascalCase** (`Orders.jsx`, `ProductDetail.jsx`), matching the exported component name exactly — not camelCase, not kebab-case. Utility modules under `utils/` are **camelCase** (`orderFormat.js`, `cartEvents.js`). Don't mix these conventions.

**State management**: no Redux, no Context providers for global state. Components use plain `useState`/`useEffect` and call `api/client.js` functions directly inside `useEffect`. Session/auth state is read/written straight to `localStorage` via `utils/session.js` (`getSessionId`, `getUser`, `setUser`, `clearUser`) — no provider wraps the app for this. Follow this pattern for a new page: local component state + a direct API call in `useEffect`, not a new global store.

**API calls**: one shared `request()` helper in `api/client.js` wraps `fetch`, injects the `Authorization` header from `getUser()?.token` when present, and throws `new Error(data.error || "Request failed")` on a non-ok response. Each endpoint is a small exported function built on `request()` (e.g. `getOrders`, `addToCart`). Add new endpoints the same way in this one file — don't introduce axios or a second HTTP client.

**Styling**: one global `index.css` with plain class selectors — no Tailwind, no CSS Modules, no MUI/emotion, no styled-components. New UI uses plain class names added to `index.css`, matching the existing naming (e.g. `page-centered`, `form-card`, `order-list`).

**Function components only**, no class components.

**`data-testid` convention — load-bearing, not optional.** Every interactive or asserted element (buttons, inputs, links, list rows, messages, empty/loading/error states, computed totals) carries a `data-testid` in kebab-case, scoped to the page/feature (`orders-page`, `orders-empty`, `order-row-${id}`, `order-detail-total`). The UI test automation (a separate framework, outside this repo) locates elements by these attributes — a missing one silently breaks automation rather than failing visibly in this repo. See `pages/Orders.jsx` for the reference shape (page container, loading/error/empty states, per-row id). Any new interactive element follows this without being asked.

**Linting**: **none configured** — no `eslint.config.js`/`.eslintrc*`, no Prettier on the client either (despite `npm run dev`/`build` working via Vite). Don't propose `npm run lint` — it doesn't exist. Verification is `npm run build` (catches import/syntax errors) plus the vitest suite.
