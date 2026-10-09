# ShopNest

A small demo e-commerce app (Demoblaze-style) with an actual source codebase, built so it can be used for unit testing, API testing, and UI testing in one place.

## Structure

- `server/` — Express API (products, auth, cart, checkout). Business logic lives in `server/utils/cart.js` and is unit-tested with Vitest (`server/tests/`).
- `client/` — React + Vite frontend (product listing, login, cart, checkout). Components are unit-tested with Vitest + React Testing Library (`client/src/tests/`). All interactive elements carry `data-testid` attributes for stable UI automation locators.

## Running locally

```bash
# terminal 1
cd server && npm install && npm run dev   # http://localhost:5000

# terminal 2
cd client && npm install && npm run dev   # http://localhost:5173
```

## Running tests

```bash
cd server && npm test   # unit tests + API integration tests
cd client && npm test   # component/unit tests
```

## Demo login

- username: `testuser`, password: `Test@123`

## API endpoints

- `GET /api/products` / `GET /api/products/:id`
- `POST /api/auth/login` / `POST /api/auth/signup`
- `GET /api/cart/:sessionId`
- `POST /api/cart/:sessionId/add`
- `POST /api/cart/:sessionId/remove`
- `POST /api/cart/:sessionId/update`
- `POST /api/cart/:sessionId/checkout` (coupons: `SAVE10`, `SAVE20`)
