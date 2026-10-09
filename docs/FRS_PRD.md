# ShopNest — Functional Requirements Specification & Product Requirements Document

| | |
|---|---|
| **Product** | ShopNest demo storefront |
| **Project key** | SHOP (SpurQuality) |
| **Version** | 1.5 |
| **Last updated** | 2026-10-04 |
| **Source of truth** | Reverse-engineered from `client/` (React + Vite) and `server/` (Express) source, verified live against `http://localhost:5173` via Playwright |

## 1. Purpose

ShopNest is a small, fully-functional e-commerce reference application (Demoblaze-style) built so SpurQLabs and its clients can practice **unit testing, API testing, and UI test automation** against real, working application code rather than static mock-ups. This document captures:

1. The **current, implemented behavior** of the application as functional requirements, each phrased as a user story and given a `SHOP-ST-xxx` ID so it can be loaded into SpurQuality for test design and traceability.
2. A **future/backlog** section of features not yet built, so product and QA can plan ahead of implementation.

Two stories already exist in SpurQuality and are referenced here for continuity:
- **SHOP-ST-001 — Contact Us Module - Form Submission** (implemented — see §4.7)
- **SHOP-ST-002 — Wishlist — Save Products for Later** (not yet implemented — see §6.1, Future Features)

All other story IDs below (`SHOP-ST-003` onward) are proposed numbering for stories not yet created in SpurQuality, continuing the same sequence.

**Story format policy:** every story in this document — implemented or backlog — is written as a **full vertical slice**: one shippable, end-to-end feature a user can actually exercise, not a layer of the stack. No story is split into a separate "frontend story" and "backend story." Each story includes a **Layers touched** line naming the frontend and backend pieces involved, purely for engineering estimation/sequencing — it is informational, not an instruction to split the work across separate tickets.

All 43 stories roll up into 7 functional epics — see **§11 Epics** for the grouping, each epic's business goal, and its member stories. These replace the single, test-automation-scoped `SHOP-EP-001` already in SpurQuality (kept as-is, but not used as the template for how these epics are structured — it groups by testing layer rather than by shippable product capability).

## 2. Scope

**In scope:** product browsing & filtering, product detail, account signup/login/logout, cart management, checkout with coupon codes, order confirmation, static Contact Us and About Us pages.

**Out of scope (current build):** real payment processing, persistent server-side storage (data is in-memory and resets on server restart), admin/catalog management, order history, email/notifications, and anything listed in §6 Future Features.

## 3. Personas

| Persona | Description | Primary goals |
|---|---|---|
| **Shopper (guest)** | Unauthenticated visitor | Browse products, view details, add to cart, check out |
| **Shopper (registered)** | Logged-in user (`testuser`/`Test@123` or `demo`/`Demo@123`, or self-registered) | Same as guest, with persistent identity in the nav bar |
| **QA Engineer** | Internal/external tester | Needs stable locators (`data-testid`), predictable API responses, and deterministic business rules (pricing, discounts) to automate against |

## 4. Current Functionality (Implemented)

### 4.1 Architecture Summary

- **Client:** React 18 + Vite, client-side routing via `react-router-dom`. No global state library — session/user identity lives in `localStorage`; cart state is fetched from the API and broadcast across components via a custom `window` event (`shopnest:cart-changed`).
- **Server:** Express REST API. All data (`products`, `users`, per-session `carts`) is held in in-memory JS structures — **nothing persists across server restarts**, and there is no database.
- **Session model:** Anonymous cart identity is a randomly generated `sessionId` stored in `localStorage` (`getSessionId()`), independent of login state. Logging in does **not** merge or migrate a guest cart to a user account — cart identity is purely the browser-local `sessionId`.
- **Auth model:** Login returns a mock bearer-style token (`mock-token-<id>`) that is stored client-side but **never sent on subsequent requests** — there is no server-side session validation or protected-route enforcement. Any page can be viewed without being logged in.

### 4.2 SHOP-ST-003 — Product Catalog Browsing

**As a** shopper, **I want to** view all products and filter by category, **so that** I can find items I'm interested in.

- Home page (`/`, `data-testid="home-page"`) loads all products via `GET /api/products` on mount.
- Catalog contains 8 seed products across 3 categories:

| ID | Name | Category | Price |
|---|---|---|---|
| 1 | Samsung Galaxy S24 | phones | $799 |
| 2 | iPhone 15 | phones | $999 |
| 3 | Nokia Edge | phones | $299 |
| 4 | Dell Inspiron 15 | laptops | $899 |
| 5 | MacBook Pro 14 | laptops | $1999 |
| 6 | Lenovo ThinkPad | laptops | $1099 |
| 7 | Apple Monitor 24 | monitors | $399 |
| 8 | Dell UltraSharp 27 | monitors | $449 |

- Sidebar category filter buttons (`filter-all`, `filter-phones`, `filter-laptops`, `filter-monitors`) call `GET /api/products?category=<key>` and sync selection to the URL query string (`?category=phones`), so filtered views are shareable/bookmarkable.
- Footer also links directly to pre-filtered category URLs.
- Each product card (`product-{id}`) shows image, name (links to detail page), price, and an **Add to cart** button (`add-to-cart-{id}`).
- **Layers touched:** Frontend (Home page, category sidebar, product grid, URL query sync) + Backend (`GET /api/products`, category filter query param).
- **Acceptance criteria:**
  - AC1: Loading `/` with no query param shows all 8 products.
  - AC2: Selecting a category filter shows only products in that category and highlights the active filter button.
  - AC3: Navigating directly to `/?category=laptops` pre-selects the Laptops filter and shows 3 laptop products.
  - AC4: Clicking a product image or name navigates to `/product/{id}`.

### 4.3 SHOP-ST-004 — Product Detail View

**As a** shopper, **I want to** view full details of a single product, **so that** I can decide whether to buy it.

- Route `/product/:id` (`data-testid="product-detail-page"`) fetches `GET /api/products/:id`.
- Displays image, name, full description, price, and an **Add to cart** button (`pdp-add-to-cart`).
- Shows "Loading..." while the fetch is pending; renders nothing (`product === null`) if the product ID doesn't exist (404 from API) — **no explicit "not found" message is shown to the user** (see §7 Known Limitations).
- A "← Back to products" link returns to `/`.
- **Layers touched:** Frontend (Product Detail page, Add to cart action, toast/animation trigger) + Backend (`GET /api/products/:id`, `POST /api/cart/:sessionId/add`).
- **Acceptance criteria:**
  - AC1: Visiting `/product/1` shows "Samsung Galaxy S24", its description, and "$799".
  - AC2: Visiting `/product/999` (non-existent) shows no product content and no error message.
  - AC3: Clicking "Add to cart" adds exactly one unit and shows the toast + fly-to-cart animation (see §4.9).

### 4.4 SHOP-ST-005 — User Signup

**As a** visitor, **I want to** create an account, **so that** I can log in as a named user.

- Route `/signup` (`signup-page`). Fields: username (`signup-username`), password (`signup-password`). Submit via `signup-submit`.
- Calls `POST /api/auth/signup { username, password }`.
- **Business rules:**
  - Both fields required client-side (HTML-level only; no explicit inline validation message beyond browser default) — server also rejects empty fields with `400 "Username and password are required"`.
  - Server rejects duplicate usernames with `409 "Username already exists"`.
  - New users are assigned an incrementing numeric ID (`users.length + 1`) and stored **in memory only** — accounts do not survive a server restart.
  - Password is stored and compared in **plain text** (no hashing) — flagged as a security limitation, acceptable for a test-practice app but must not be treated as a real auth pattern.
- On success: shows success message (`signup-success`) "Account created! Redirecting to login..." and auto-navigates to `/login` after 1.2s.
- On failure: shows inline error (`signup-error`) with the server's message.
- **Layers touched:** Frontend (Signup form, inline error/success states, redirect) + Backend (`POST /api/auth/signup`, duplicate-username check, in-memory user store).
- **Acceptance criteria:**
  - AC1: Signing up with a new username succeeds and redirects to Login after ~1.2s.
  - AC2: Signing up with an existing username (e.g. `testuser`) shows "Username already exists".
  - AC3: Submitting with either field empty shows "Username and password are required".

### 4.5 SHOP-ST-006 — User Login / Logout

**As a** registered user, **I want to** log in and out, **so that** the app recognizes my identity.

- Route `/login` (`login-page`). Fields: `login-username`, `login-password`. Submit via `login-submit`.
- Calls `POST /api/auth/login { username, password }`.
- Seed accounts available out of the box:

| Username | Password |
|---|---|
| `testuser` | `Test@123` |
| `demo` | `Demo@123` |

- On success: stores `{ id, username, token }` in `localStorage` (`user`) and navigates to `/`.
- On failure (`401`): shows inline error (`login-error`) — "Invalid username or password"; empty fields show "Username and password are required" (`400`).
- Once logged in, the nav bar replaces Sign up/Login links with the username (`nav-username`) and a **Logout** button (`nav-logout`), which clears `localStorage.user` and redirects to `/login`.
- **Note:** login state is purely cosmetic (nav display) — it does not gate access to `/cart`, `/checkout`, or any other route, and the cart itself is tied to the anonymous `sessionId`, not the logged-in user.
- **Layers touched:** Frontend (Login form, nav bar auth state, logout action) + Backend (`POST /api/auth/login`, credential check against in-memory user store).
- **Acceptance criteria:**
  - AC1: Logging in with `testuser`/`Test@123` succeeds, nav shows "testuser" + Logout.
  - AC2: Logging in with wrong credentials shows "Invalid username or password" and does not navigate away.
  - AC3: Clicking Logout clears the session and returns nav to Sign up/Login state.

### 4.6 SHOP-ST-007 — Shopping Cart Management

**As a** shopper, **I want to** add, view, and remove items from my cart, **so that** I can control what I'm about to buy.

- Cart identity: anonymous `sessionId` (localStorage), shared across guest and logged-in states on the same browser.
- **Add to cart:** available from Home product cards and the Product Detail page. Calls `POST /api/cart/:sessionId/add { productId, quantity: 1 }`. Adding a product already in the cart **increments its quantity** rather than creating a duplicate line (`addToCart` merges by `productId`).
- **View cart:** `/cart` (`cart-page`) calls `GET /api/cart/:sessionId`, rendering each line (`cart-item-{productId}`) with thumbnail, name, `price × quantity = lineTotal`, and a **Remove** button (`cart-remove-{productId}`). Shows "Cart is empty" (`cart-empty`) when there are no items.
- **Remove from cart:** `POST /api/cart/:sessionId/remove { productId }` removes the entire line (not a decrement).
- **Cart total:** `cart-total` shows the sum of all line totals, computed server-side (`calculateTotal`).
- **Nav cart badge:** `nav-cart`/`cart-count` shows the running total item quantity (not line count) in the nav bar at all times, with a brief "bump" animation on change, kept in sync via the `shopnest:cart-changed` browser event and a monotonic sequence number (`appliedSeq`) that discards out-of-order responses.
- **Checkout entry:** `cart-checkout` button navigates to `/checkout`; disabled when the cart is empty.
- **Server capability not exposed in the UI:** `POST /api/cart/:sessionId/update { productId, quantity }` exists and supports setting an exact quantity (removing the line if `quantity <= 0`), but **no client control calls it** — see §7 Known Limitations and §6.2.
- **Layers touched:** Frontend (Cart page, nav cart badge, add/remove actions, cart-changed event sync) + Backend (`GET/POST /api/cart/:sessionId/*`, server-side per-session cart store, `calculateTotal`).
- **Acceptance criteria:**
  - AC1: Adding the same product twice results in one cart line with quantity 2, not two lines.
  - AC2: Removing a line removes it entirely regardless of quantity.
  - AC3: The nav cart badge always reflects total quantity across all lines and updates immediately after add/remove.
  - AC4: Checkout button is disabled (not clickable) when the cart has zero items.

### 4.7 SHOP-ST-001 — Contact Us Module (existing story, implemented)

**As a** visitor, **I want to** send a message via the Contact Us page, **so that** I can reach ShopNest with a question.

- Route `/contact` (`contact-page`). Fields: Email (`contact-email`), Name (`contact-name`), Message (`contact-message`, textarea), submit via `contact-submit`.
- **This is entirely client-side** — there is no backend endpoint; submission only checks that all three fields are non-empty, then swaps the form for a confirmation message (`contact-sent`): "Thanks {name}, we received your message and will reply to {email} soon."
- No email format validation beyond "non-empty"; no message is actually sent/stored anywhere.
- **Layers touched:** Frontend only — no backend involved (see Known Limitation #7). This is the one current story that is *not* a full vertical slice; flagged here explicitly rather than silently, and a real backend (persisted message + optional notification) is proposed as a future enhancement alongside §6.10 (Order Confirmation Notification Hook).
- **Acceptance criteria:**
  - AC1: Submitting with all fields filled shows the thank-you message personalized with name and email.
  - AC2: Submitting with any field empty does nothing (form stays, no error message is shown — see §7).

### 4.8 SHOP-ST-008 — Checkout & Order Placement

**As a** shopper, **I want to** enter shipping/payment details and place an order, **so that** I can complete my purchase.

- Route `/checkout` (`checkout-page`), reached only via the cart's Checkout button (not directly guarded — can be navigated to with an empty cart, see §7).
- Fields (all required except coupon): Full Name (`checkout-name`), Country (`checkout-country`), City (`checkout-city`), Card Number (`checkout-card`), Exp. Month (`checkout-month`), Exp. Year (`checkout-year`), Coupon — optional (`coupon-input`).
- **Client-side validation (`checkout-error`):**
  - All of Full Name, Country, City, Card Number, Exp Month, Exp Year must be non-empty → else "Please fill in all required fields".
  - Card number (spaces stripped) must match `^\d{12,19}$` → else "Card number must be 12-19 digits". **Note:** expiry month/year and CVV are collected but never validated or used in any calculation — purely cosmetic fields.
- Submit calls `POST /api/cart/:sessionId/checkout { coupon }`.
  - Server 400s with `"Cart is empty"` if the cart has no items.
  - Server computes `subtotal` via `calculateTotal`, applies discount (see §4.9), generates `orderId` as `ORD-<timestamp-ms>`, **empties the server-side cart for that session**, and returns `{ orderId, subtotal, total, coupon }`.
- On success: shows **Order Confirmed** (`order-confirmation`) with Order ID (`order-id`), shipping summary (name/city/country as entered — not validated against any real address format), and Total paid (`order-total`); nav cart badge resets to 0. "Back to shopping" returns to `/`.
- On failure (e.g. invalid coupon): shows inline error (`checkout-error`) with the server's message; cart is **not** cleared.
- **Layers touched:** Frontend (Checkout form, client-side validation, order confirmation screen) + Backend (`POST /api/cart/:sessionId/checkout`, subtotal/discount calculation, order ID generation, cart clearing).
- **Acceptance criteria:**
  - AC1: Submitting with a missing required field shows "Please fill in all required fields" and does not call the API.
  - AC2: Submitting with a card number of 11 digits shows "Card number must be 12-19 digits".
  - AC3: Placing a valid order with no coupon charges the full subtotal and clears the cart.
  - AC4: Placing a valid order with an invalid coupon shows "Invalid coupon code" and leaves the cart untouched.

### 4.9 SHOP-ST-009 — Coupon / Discount Codes

**As a** shopper, **I want to** apply a coupon code at checkout, **so that** I get a discount on my order.

- Supported, case-insensitive codes (`applyDiscount` in `server/utils/cart.js`):

| Code | Discount |
|---|---|
| `SAVE10` | 10% off subtotal |
| `SAVE20` | 20% off subtotal |
| *(blank)* | No discount applied |
| *(anything else)* | Rejected — `400 "Invalid coupon code"` |

- Total is rounded to 2 decimal places (`Number(total.toFixed(2))`).
- Only one coupon per order; no stacking, no expiry, no minimum order value, no per-user/per-use limits.
- **Layers touched:** Frontend (coupon input field on Checkout) + Backend (`applyDiscount` in `POST /api/cart/:sessionId/checkout`). **Note:** this story is a sub-capability of SHOP-ST-008 Checkout (same route, same endpoint, same deployed unit) rather than an independently shippable slice — kept as its own story here only because its business rule (coupon rate table) is distinct enough to test and evolve separately (see §6.14 for its backlog extension).
- **Acceptance criteria:**
  - AC1: `SAVE10` on a $799 cart yields total `$719.1`.
  - AC2: `SAVE20` on a $799 cart yields total `$639.2`.
  - AC3: Lowercase `save10` is accepted (case-insensitive) and behaves identically to `SAVE10`.
  - AC4: An unrecognized code (e.g. `BADCODE`) is rejected and the order is not placed.

### 4.10 SHOP-ST-010 — About Us Page

**As a** visitor, **I want to** learn what ShopNest and SpurQLabs are, **so that** I understand the context of the site.

- Static route `/about` (`about-page`) describing ShopNest's purpose as a QA reference app and SpurQLabs as its maintainer. No dynamic data, no forms.
- **Layers touched:** Frontend only — static content, no backend required (this is a legitimate complete slice, not a gap: the feature needs no server data).
- **Acceptance criteria:** AC1: Page renders its three info cards ("Why ShopNest exists", "Built for testing practice", "About SpurQLabs") with no console errors.

### 4.11 Cross-Cutting UI Behaviors (Reference Only — Not a Standalone Story)

The items below are shared technical behaviors woven through multiple stories above (4.2–4.8). They are intentionally **not** given a `SHOP-ST-xxx` ID or acceptance criteria of their own — they aren't an independently shippable feature, just implementation detail that several stories' acceptance criteria already reference (e.g. SHOP-ST-004 AC3 depends on the toast/animation behavior documented here). Do not create a separate SpurQuality story for this section; instead reference it from the stories that depend on it.

- **Toast notifications** (`toast-host`/`toast`): triggered on every successful "Add to cart" ("Product added to cart!"), auto-dismiss after 1.2s, stack if multiple fire in quick succession.
- **Fly-to-cart animation:** a cloned element visually animates from the clicked product's image toward the nav cart icon on every add-to-cart action (cosmetic only, not testable via functional assertions beyond "a `.fly-to-cart` element is briefly appended to `body`").
- **Global nav** (`navbar`): persistent across all pages — Home, Contact, About Us, Cart (with live count), and either Sign up/Login or Username/Logout depending on auth state.
- **Footer** (`footer`): sitemap-style links (category shortcuts, About/Contact/Cart, Login/Sign up) plus attribution to SpurQLabs.

## 5. Current API Reference

| Method | Path | Purpose | Success | Error cases |
|---|---|---|---|---|
| GET | `/api/health` | Liveness check | `200 { status: "ok" }` | — |
| GET | `/api/products` | List products, optional `?category=` | `200 [Product]` | — |
| GET | `/api/products/:id` | Single product | `200 Product` | `404` not found |
| POST | `/api/auth/login` | Authenticate | `200 { id, username, token }` | `400` missing fields, `401` invalid creds |
| POST | `/api/auth/signup` | Register | `201 { id, username }` | `400` missing fields, `409` username taken |
| GET | `/api/cart/:sessionId` | Get cart | `200 { items, total }` | — (unknown session returns empty cart) |
| POST | `/api/cart/:sessionId/add` | Add item | `200 { items, total }` | `400` invalid quantity/product not found |
| POST | `/api/cart/:sessionId/remove` | Remove item | `200 { items, total }` | — |
| POST | `/api/cart/:sessionId/update` | Set exact quantity (not used by UI) | `200 { items, total }` | — |
| POST | `/api/cart/:sessionId/checkout` | Place order | `200 { orderId, subtotal, total, coupon }` | `400` empty cart, `400` invalid coupon |

**Data model (in-memory only):**
- `Product { id, name, category, price, description, image }`
- `User { id, username, password }` — plaintext password, no PII beyond username
- `CartItem { productId, quantity }` — keyed per `sessionId` in a server-side map; enriched with product name/image/price/lineTotal only in API responses, not in storage

## 6. Future Features (Backlog — not yet implemented)

These are proposed stories for product growth. None of this logic exists on `main` today — the one exception is SHOP-ST-002, which has in-progress (unmerged) implementation work; see its note below.

### 6.1 SHOP-ST-002 — Wishlist — Save Products for Later *(existing story — in progress on an unmerged branch)*

**As a** shopper browsing ShopNest, **I want to** save products to a wishlist and move them to my cart later, **so that** I don't lose track of items I'm interested in but not ready to buy yet.

> **Implementation status (as of 2026-10-04):** Not on `main`, but a substantial implementation exists on the unmerged branch `feature/wishlist` (commit `69655d3`, authored by rutuja.raut@spurqlabs.com) — server routes/utils, the Wishlist client page, and API wiring across Home/ProductDetail/App/Footer (~875 lines), closely matching the spec below (BR1–BR4 idempotency/validation rules are implemented as written). However: **no pull request has been opened**, **zero automated test files exist on the branch** (0% coverage), and no gap-check has run. SpurQuality status is set to **"In Progress"** accordingly — not "Ready To Test" (nothing is merged or deployable yet) and not "To Do" (real work has started). This branch is the *only* non-`main` branch in the repo and the repo has no PR history at all, so no other backlog story has similar in-flight work.

**Background / Context:** Mirrors the existing Cart architecture already in the app — no login required, tracked by an anonymous `sessionId` (stored in `localStorage`), persisted in-memory on the server per session (same limitation as Cart — cleared on server restart, not shared across devices/browsers).

**In Scope:**
1. Add a product to the wishlist from the product grid (Home page) via a heart-icon toggle.
2. Add/remove a product from the wishlist on the Product Detail page via a labeled button.
3. View all wishlisted products on a dedicated Wishlist page.
4. Remove an item from the wishlist directly from the Wishlist page.
5. Move an item from the wishlist to the cart (adds to cart + removes from wishlist in one action).
6. Empty-state messaging when the wishlist has no items.
7. Wishlist entry points in the nav bar and footer.

**API Endpoints:**

| Method | Endpoint | Body | Success (200) | Error |
|---|---|---|---|---|
| GET | `/api/wishlist/:sessionId` | — | `{ items: Product[] }` | — |
| POST | `/api/wishlist/:sessionId/add` | `{ productId }` | `{ items: Product[] }` | `400 { error: "Product not found" }` if productId doesn't exist |
| POST | `/api/wishlist/:sessionId/remove` | `{ productId }` | `{ items: Product[] }` | — (idempotent; removing a non-member productId just returns the unchanged list) |

Product shape returned: `{ id, name, category, price, description, image }`.

**Business Rules:**
- **BR1:** Adding a product already in the wishlist does not create a duplicate entry (idempotent add).
- **BR2:** Adding a non-existent productId returns 400 with `{ error: "Product not found" }`; the wishlist is left unchanged.
- **BR3:** Removing a productId not currently in the wishlist is a no-op that still returns 200 with the current list.
- **BR4:** Each sessionId has a completely independent wishlist — no cross-session leakage.
- **BR5:** "Move to cart" performs two effects atomically from the user's perspective: item is added to the cart (qty 1) and removed from the wishlist.

- **Layers touched:** Frontend (heart-icon toggle on Home/PDP, Wishlist page, nav/footer entry points) + Backend (new `GET/POST /api/wishlist/:sessionId`, `/add`, `/remove` endpoints mirroring `cart.js`'s per-session store pattern).

**Acceptance Criteria (Given/When/Then):**
- **AC1 — Add to wishlist from product grid:** Given I am on the Home page, when I click the heart icon on a product card, then the product is added to my wishlist, the icon switches to its filled/active state, and a "Added to wishlist!" toast appears.
- **AC2 — Remove from wishlist via the same toggle:** Given a product's heart icon is in the active (filled) state, when I click it again, then the product is removed from my wishlist and the icon reverts to its default outline state.
- **AC3 — Add/remove from Product Detail page:** Given I am viewing a product's detail page, when I click "Add to wishlist", then the product is added and the button label changes to "Remove from wishlist". When I click "Remove from wishlist" afterward, then the product is removed and the label reverts to "Add to wishlist".
- **AC4 — View wishlist:** Given I have 1+ products saved, when I open the Wishlist page (nav or footer link), then I see each saved product's image, name, and price listed.
- **AC5 — Empty wishlist state:** Given my wishlist has no items, when I open the Wishlist page, then I see the message "Your wishlist is empty" and no item list is rendered.
- **AC6 — Move item to cart:** Given a product is in my wishlist, when I click "Move to cart" on the Wishlist page, then the product is added to my cart (qty 1), removed from the wishlist list, and the nav cart-count badge updates to reflect the new total.
- **AC7 — Remove directly from Wishlist page:** Given a product is in my wishlist, when I click "Remove" on the Wishlist page, then it disappears from the list immediately without affecting the cart.
- **AC8 — Duplicate add is idempotent (API):** Given a product is already in the wishlist, when `POST /api/wishlist/:sessionId/add` is called again with the same productId, then the response's items array still contains exactly one entry for that product.
- **AC9 — Invalid product on add (API):** Given a productId that does not exist in the product catalog, when `POST /api/wishlist/:sessionId/add` is called with it, then the response is 400 with `{ error: "Product not found" }`, and the wishlist is unchanged.
- **AC10 — Remove of non-member product is a safe no-op (API):** Given a productId not currently in the wishlist, when `POST /api/wishlist/:sessionId/remove` is called with it, then the response is 200 and the returned items list is unchanged.
- **AC11 — Session isolation (API):** Given two distinct sessionIds, each adding different products, when each session's wishlist is fetched via `GET /api/wishlist/:sessionId`, then each returns only its own items, with no cross-contamination.

**Out of Scope:**
- Persisting wishlist across devices/logins (would require account-linked storage, not just session).
- Wishlist sharing (public links).
- Item notes, priority, or quantity on wishlist entries.
- Sorting/filtering the wishlist view.

**Technical Notes:**
- Server logic: `server/utils/wishlist.js` (pure functions: `addToWishlist`, `removeFromWishlist`, `isInWishlist`) + `server/routes/wishlist.js` (Express routes), following the exact same pattern as the existing Cart module.
- Client: `client/src/pages/Wishlist.jsx`, wishlist toggle UI in `Home.jsx` and `ProductDetail.jsx`, API client functions in `client/src/api/client.js` (`getWishlist`, `addToWishlist`, `removeFromWishlist`).
- Branch: `feature/wishlist`.

**Definition of Done:**
- Code merged from `feature/wishlist` after review.
- Unit tests written and passing for `server/utils/wishlist.js`.
- API test cases written and passing for all three endpoints (happy path + BR1–BR4 edge cases above).
- Manual UI pass across Home, Product Detail, Wishlist, Cart, Nav, Footer.

### 6.2 SHOP-ST-011 — Cart Quantity Adjustment in UI

**As a** shopper, **I want to** change an item's quantity directly in my cart, **so that** I don't have to remove and re-add it just to buy more or less.

- Each cart line gains a quantity stepper (-/+ buttons) or numeric input (`cart-qty-{productId}`) wired to the already-existing `POST /api/cart/:sessionId/update` endpoint.
- Setting quantity to 0 (or below) removes the line, consistent with the existing server behavior in `updateQuantity`.
- Line total and cart total update immediately after a quantity change, using the same event-driven sync pattern as today's add/remove actions.
- **Layers touched:** Frontend only — the backend endpoint (`POST /api/cart/:sessionId/update`) already exists and needs no changes. This is still a complete, independently shippable feature: the user-visible capability doesn't exist today even though its backend does.
- **Acceptance criteria:**
  - AC1: Increasing a line's quantity via the stepper updates its line total and the cart total without a page reload.
  - AC2: Decreasing a line's quantity to 0 removes that line from the cart, same as clicking Remove.
  - AC3: The nav cart badge reflects the new total quantity immediately after any change.

### 6.3 SHOP-ST-012 — Order History ("My Orders")

**As a** registered shopper, **I want to** see my past orders, **so that** I can review what I bought and when.

- Requires checkout to persist completed orders against a user account — today `POST /api/cart/:sessionId/checkout` returns the order once and discards it; this story extends it to store `{ orderId, userId, items, subtotal, discount, total, coupon, placedAt }` server-side.
- A new `/orders` page (`order-history-page`), reachable only when logged in, lists past orders newest-first with order ID, date, item count, and total; clicking one opens its full detail (line items, shipping info, totals).
- Guest checkouts (no logged-in user) are not retrievable in Order History — a hard dependency on being logged in *at the time of checkout* — and this should be communicated to guest users at checkout (e.g. "Log in to save your order history").
- **Layers touched:** Frontend (`/orders` list + detail view) + Backend (new `GET /api/orders`, `GET /api/orders/:orderId` endpoints; orders persisted at checkout time and linked to `userId`).
- **Acceptance criteria:**
  - AC1: After placing an order while logged in, that order appears at the top of `/orders` with the correct ID, date, and total.
  - AC2: Opening an order from the list shows all its line items and matches the total shown on its original Order Confirmation screen.
  - AC3: A guest checkout (not logged in) does not appear in any user's Order History.
  - AC4: `/orders` for a user with no past orders shows an empty state, not an error.

### 6.4 SHOP-ST-013 — Product Search

**As a** shopper, **I want to** search for products by keyword, **so that** I can find something specific without browsing categories.

- A search input (`search-box`) in the nav bar submits a query that filters products by case-insensitive substring match against name and/or description.
- `GET /api/products` gains an optional `?q=` parameter; the server filters the product list by the query before returning results, consistent with how category filtering already works.
- Search composes with the existing category filter (both can be active at once) and syncs to the URL (`?q=iphone`), consistent with the existing category-filter URL pattern.
- An empty result set shows "No products match your search" rather than a blank grid.
- **Layers touched:** Frontend (search box, results state, URL sync) + Backend (`GET /api/products?q=`, substring match against name/description).
- **Acceptance criteria:**
  - AC1: Searching "iphone" shows only "iPhone 15" in the product grid.
  - AC2: Searching a term with no matches shows "No products match your search", not an empty/blank grid.
  - AC3: Combining a search term with a category filter (e.g. "pro" + Laptops) returns only laptop products matching the term.
  - AC4: Clearing the search box restores the full (or category-filtered) product list.

### 6.5 SHOP-ST-014 — Product Reviews & Ratings

**As a** shopper, **I want to** read and leave reviews on a product, **so that** I can make a more informed purchase decision and share my own experience.

- Product Detail page gains a Reviews section: a 1–5 star rating plus optional written text, submittable only by logged-in users.
- Each product's average rating and review count are shown on both the product card (grid) and detail page, computed server-side from stored reviews.
- A logged-in user may submit at most one review per product; submitting again edits their existing review rather than creating a duplicate.
- **Layers touched:** Frontend (star-rating input, review list, average-rating badge) + Backend (new `GET/POST /api/products/:id/reviews`, per-product review store, average calculation).
- **Acceptance criteria:**
  - AC1: Submitting a 5-star review with text while logged in adds it to that product's review list and updates the displayed average rating.
  - AC2: Attempting to submit a review while logged out is blocked with a prompt to log in.
  - AC3: Submitting a second review for the same product by the same user edits the original review rather than adding a second entry.
  - AC4: A product with zero reviews shows "No reviews yet" rather than a broken/zero-star display.

### 6.6 SHOP-ST-015 — Password Reset / Forgot Password

**As a** user who forgot their password, **I want to** reset it myself, **so that** I can regain access to my account without contacting support.

- Login page gains a "Forgot password?" link to a `/forgot-password` form (email/username input) that generates a mocked reset token — logged/returned in a test-visible way, since there's no real email infrastructure — rather than sending a real email.
- A `/reset-password?token=...` route accepts a new password and updates the user's stored password (still plaintext, consistent with current architecture — see Known Limitation #5) if the token is valid and unexpired.
- Reset tokens are single-use and expire after a defined window (e.g. 1 hour); an expired or already-used token shows a clear error rather than silently failing.
- **Layers touched:** Frontend (`/forgot-password` and `/reset-password` forms) + Backend (new `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, token generation/expiry/single-use tracking).
- **Acceptance criteria:**
  - AC1: Submitting a valid username/email on "Forgot password?" generates a reset token and shows a confirmation message.
  - AC2: Submitting a new password with a valid, unexpired token successfully updates the password, and the user can log in with it immediately after.
  - AC3: Submitting with an expired or already-used token shows a clear error and does not change the password.
  - AC4: Requesting a reset for a non-existent username/email shows the same generic confirmation message as a real one (no account enumeration).

### 6.7 SHOP-ST-016 — Real Payment Gateway Integration (sandbox)

**As a** shopper, **I want** my payment processed by a real (sandboxed) payment provider, **so that** checkout behaves like production e-commerce rather than a cosmetic form.

- Replace the client-side card-number regex check with a sandboxed payment provider's hosted fields or tokenization flow (e.g. Stripe test mode), so card data never touches the ShopNest server directly.
- Checkout submits a payment token (not raw card data) to a new backend endpoint, which calls the provider's sandbox API to authorize/capture the charge before creating the order.
- Provider-side test failures (declined card, insufficient funds, etc., using the provider's documented test card numbers) surface as clear checkout errors, replacing today's purely cosmetic validation.
- **Layers touched:** Frontend (provider's hosted payment fields/SDK embedded in Checkout) + Backend (new payment-authorization endpoint, server-side call to the provider's sandbox API, order creation gated on successful authorization).
- **Acceptance criteria:**
  - AC1: Completing checkout with a provider test "success" card number creates the order exactly as today's flow does.
  - AC2: Completing checkout with a provider test "decline" card number shows a specific decline error and does not create an order.
  - AC3: No raw card number ever reaches the ShopNest server or logs — only the provider's payment token does.

### 6.8 SHOP-ST-017 — Admin / Catalog Management

**As an** admin, **I want to** create, edit, and deactivate products, **so that** the catalog isn't limited to the hard-coded seed list.

- Depends on an admin role existing (see SHOP-ST-038 RBAC) to gate access; until then, an interim single-admin check may be used but must be clearly flagged as temporary.
- A `/admin/products` area lists all products with Create/Edit/Deactivate actions; editing changes name, price, category, description, and image; deactivating hides a product from the public catalog without deleting its historical order references.
- Product data moves from the hard-coded `products.js` array to a mutable server-side store (still in-memory, consistent with current architecture, unless persistence is added as a separate concern).
- **Layers touched:** Frontend (`/admin/products` list + create/edit forms) + Backend (new `POST/PUT /api/products`, `POST /api/products/:id/deactivate`, admin-role check enforced on all of them).
- **Acceptance criteria:**
  - AC1: Creating a product via the admin form makes it immediately visible in the public catalog (`/`).
  - AC2: Editing a product's price updates what's shown on its product card and detail page immediately.
  - AC3: Deactivating a product removes it from the public catalog grid but does not delete it from any order that already referenced it.
  - AC4: A non-admin user cannot perform admin actions even by calling the endpoints directly (`403`).

### 6.9 SHOP-ST-018 — Saved Shipping Addresses

**As a** registered shopper, **I want to** save a shipping address, **so that** I don't have to retype it every time I check out.

- A logged-in user can save one or more named addresses (e.g. "Home", "Office") from an account page or directly from checkout ("Save this address").
- Checkout form gains an address picker for logged-in users with at least one saved address; selecting one pre-fills Full Name/Country/City; manual entry remains available.
- Deleting a saved address does not affect any past order that used it — orders store an address snapshot at the time of purchase, not a live reference.
- **Layers touched:** Frontend (account address book UI, checkout address picker) + Backend (new `GET/POST/DELETE /api/users/:id/addresses`, addresses linked to `userId`).
- **Acceptance criteria:**
  - AC1: Saving an address during checkout makes it available for selection on the next checkout.
  - AC2: Selecting a saved address at checkout pre-fills the relevant fields correctly.
  - AC3: Deleting a saved address removes it from future selection but does not alter any already-placed order's recorded shipping info.
  - AC4: Guests (not logged in) see no address picker and must enter shipping details manually, as today.

### 6.10 SHOP-ST-019 — Order Confirmation Notification Hook

**As a** shopper, **I want** confirmation that my order was received, **so that** I have reassurance beyond the on-screen confirmation page.

- On successful checkout, fire a notification event — implemented as a mocked/logged "confirmation sent" event plus a visible on-page acknowledgment (e.g. "A confirmation has been sent"), rather than a real email, since there's no email infrastructure today.
- The event is verifiable via a test hook/log (e.g. an in-memory notification log endpoint) so automated tests can confirm it fired without a real mail server.
- Exactly one notification fires per completed order — refreshing the Order Confirmation screen must not re-trigger it.
- **Layers touched:** Frontend (on-page "confirmation sent" acknowledgment) + Backend (notification event emitted at successful checkout, logged/stored for test verification).
- **Acceptance criteria:**
  - AC1: Completing an order triggers exactly one logged notification event, verifiable via the test hook.
  - AC2: Refreshing the Order Confirmation page does not trigger a second notification event.
  - AC3: A failed checkout (e.g. invalid coupon) does not trigger any notification event.

### 6.11 SHOP-ST-020 — Account/Cart Linking on Login

**As a** shopper who added items to my cart before logging in, **I want** those items still in my cart after I log in, **so that** I don't lose my selections.

- Today, cart identity is purely the browser's `sessionId` and never changes on login/logout, which masks this problem rather than solving it — a user is never actually prompted to merge anything, and nothing is observably broken yet.
- Once cart identity can diverge from a single `sessionId` (e.g. once a user logs in on a second device, or once SHOP-ST-012 Order History ties carts more closely to accounts), logging in must explicitly reconcile the guest `sessionId` cart with any cart already tied to the user's account: merge line items (summing quantities for shared products) rather than silently discarding either side.
- This story has no independently observable effect under today's single-`sessionId` architecture — schedule it alongside whichever future story first causes cart identity to diverge (most likely SHOP-ST-012).
- **Layers touched:** Frontend (triggering the merge check at login) + Backend (merge logic combining guest-session cart and account cart into one).
- **Acceptance criteria:**
  - AC1: A guest with items in their cart who logs in sees those same items still in their cart afterward.
  - AC2: Logging in on a second device/browser where the account already has a saved cart merges both carts' line items (summing quantities for shared products) rather than one replacing the other.
  - AC3: No cart items are silently lost during a login-triggered merge.

### 6.12 SHOP-ST-021 — Sorting & Price Filtering

**As a** shopper, **I want to** sort and filter products by price, **so that** I can find items within my budget quickly.

- Home page gains a sort control (e.g. Price: Low to High, Price: High to Low, Name A–Z) and a price-range filter (min/max), both composing with the existing category filter.
- `GET /api/products` gains optional `sort`, `minPrice`, and `maxPrice` query parameters; sorting and filtering happen server-side, consistent with how category filtering already works.
- Selections sync to the URL query string, consistent with the existing category-filter pattern, so sorted/filtered views are shareable/bookmarkable.
- **Layers touched:** Frontend (sort dropdown, price range inputs, URL sync) + Backend (`GET /api/products` extended with `sort`, `minPrice`, `maxPrice`).
- **Acceptance criteria:**
  - AC1: Selecting "Price: Low to High" reorders the product grid from cheapest to most expensive.
  - AC2: Setting a price range of $300–$900 shows only products within that range.
  - AC3: Combining a category filter, a price range, and a sort order all apply together correctly.
  - AC4: Navigating directly to a URL with sort/price-range query params pre-applies them on load.

### 6.13 SHOP-ST-022 — Inventory / Stock Limits

**As a** shopper, **I want to** see when a product is out of stock, **so that** I don't try to buy something unavailable.

- Each product gains a server-side `stock` quantity; product cards and the detail page show "Out of stock" and disable Add to Cart when `stock <= 0`, and show "Only N left" when stock is low (e.g. below 5).
- `POST /api/cart/:sessionId/add` rejects (`400`) attempts to add more units than are currently in stock, accounting for what's already in the cart for that product.
- Placing an order decrements stock for each purchased product; this should happen atomically with order creation (a documented simplification given this app's in-memory, single-process nature, rather than a true distributed-lock solution).
- **Layers touched:** Frontend ("Out of stock"/"Only N left" UI, disabled Add to Cart) + Backend (`stock` field on Product, stock check in `addToCart`, stock decrement at checkout).
- **Acceptance criteria:**
  - AC1: A product with `stock: 0` shows "Out of stock" and its Add to Cart button is disabled on both the grid and detail page.
  - AC2: Attempting to add more units to the cart than are in stock is rejected with a clear error.
  - AC3: Completing an order decrements stock for each purchased product by the quantity bought.
  - AC4: A product with low stock (e.g. 3 left) shows an "Only 3 left" indicator.

### 6.14 SHOP-ST-023 — Multi-Coupon Rules Engine

**As a** product owner, **I want** coupons to support expiry, minimum order value, and usage limits, **so that** promotions can be run safely without manual code changes per campaign.

- Replace the hard-coded `{ SAVE10: 0.1, SAVE20: 0.2 }` map in `applyDiscount` with a coupon record store: `{ code, discountRate, expiresAt, minOrderValue, maxUsesPerUser, category }`.
- At checkout, a coupon is rejected — with a specific, distinct error message per reason — if: it's expired, the order subtotal is below its minimum, the current user has already used it the maximum number of times, or (if category-restricted) the cart contains no items from that coupon's category.
- Existing `SAVE10`/`SAVE20` behavior remains available as two rows in the new coupon store with no expiry/minimum/usage-limit restrictions, so current checkout behavior is unaffected unless a campaign owner explicitly adds constraints to a code.
- **Layers touched:** Frontend (checkout error display already exists — only new, more specific error messages need to render) + Backend (coupon rules engine replacing `applyDiscount`'s hard-coded map; per-user coupon usage tracking).
- **Acceptance criteria:**
  - AC1: `SAVE10` continues to work exactly as it does today (10% off, no restrictions) after the engine replaces the old map.
  - AC2: A coupon configured with a minimum order value rejects checkout with a specific "Order must be at least $X to use this code" message when the subtotal is below that minimum.
  - AC3: An expired coupon is rejected with a specific "This coupon has expired" message, distinct from "Invalid coupon code".
  - AC4: A coupon with a per-user usage cap is rejected on a user's Nth+1 attempt with a specific "You've already used this coupon" message.

---

The stories below (6.15–6.34) are a second wave of backlog additions, detailed to the same level as the current/implemented stories in §4 so they can be taken straight into SpurQuality story creation without further elaboration.

### 6.15 SHOP-ST-024 — Product Variants (Size / Color / Configuration)

**As a** shopper, **I want to** select a specific variant of a product (e.g. storage size, color), **so that** I buy the exact configuration I want.

- Products may define a list of variant attributes (e.g. Storage: 128GB/256GB, Color: Black/Silver), each combination having its own price (absolute or delta from base price).
- Product Detail page shows variant selector controls; the displayed price updates live based on the current selection.
- **Add to cart requires a variant selection** whenever a product defines variants — the Add to Cart action is disabled/blocked until one is chosen.
- Cart lines store the selected variant combination and display it alongside the product name (e.g. "iPhone 15 — 256GB / Black"); `addToCart` must treat different variants of the same `productId` as **distinct lines**, not merge them.
- Products without any defined variants behave exactly as today (no selector, single line per product).
- **Layers touched:** Frontend (variant selector on PDP, price update, distinct cart-line display) + Backend (variant attributes/pricing on Product, `addToCart` updated to key cart lines by productId+variant).
- **Acceptance criteria:**
  - AC1: A product with variants shows selector controls on its detail page; Add to Cart is disabled until a variant is chosen.
  - AC2: Selecting a different variant updates the displayed price before adding to cart.
  - AC3: Adding "iPhone 15 — 128GB" and "iPhone 15 — 256GB" produces two separate cart lines, not one merged line.
  - AC4: A product with no variants shows no selector and adds to cart exactly as it does today.

### 6.16 SHOP-ST-025 — Product Comparison Tool

**As a** shopper, **I want to** select multiple products and compare their specs side-by-side, **so that** I can decide which to buy.

- A "Compare" control on each product card/detail page adds that product to a comparison tray, capped at a defined maximum (e.g. 4 products).
- A `/compare` page renders a table of the selected products' key attributes (name, price, category, description) as columns.
- Comparison selection is session-only (not persisted to a user account) and independent of cart/wishlist contents.
- **Layers touched:** Frontend only — comparison tray and `/compare` table can be built entirely from the existing `GET /api/products`/`GET /api/products/:id` responses, held client-side; no backend changes required.
- **Acceptance criteria:**
  - AC1: Selecting "Compare" on 2+ products and opening the comparison view shows one column per selected product.
  - AC2: Attempting to add a product beyond the configured maximum shows a message and does not add it.
  - AC3: Removing a product from the comparison tray updates the table immediately.
  - AC4: Clearing the comparison tray empties the `/compare` page back to its empty state.

### 6.17 SHOP-ST-026 — Recently Viewed Products

**As a** shopper, **I want to** see products I recently looked at, **so that** I can quickly return to them.

- Visiting a Product Detail page appends that product to a client-side "recently viewed" list (e.g. `localStorage`), most-recent-first, de-duplicated, capped at a defined length (e.g. 8).
- Displayed as a rail on the Home page and/or Product Detail page labeled "Recently viewed".
- **Layers touched:** Frontend only — tracked via client-side `localStorage`, rendered from already-available product data; no backend changes required.
- **Acceptance criteria:**
  - AC1: Viewing products 1, 2, then 3 in order shows the recently-viewed rail as [3, 2, 1] (most recent first).
  - AC2: Re-viewing product 1 moves it to the front of the list without creating a duplicate entry.
  - AC3: The list never exceeds the configured cap; the oldest entry drops off once the cap is exceeded.
  - AC4: Clearing browser local storage resets the recently-viewed list to empty.

### 6.18 SHOP-ST-027 — Related / Recommended Products

**As a** shopper, **I want to** see related products on a product's detail page, **so that** I can discover other relevant items.

- Product Detail page shows a "You may also like" rail, sourced from other products in the same category, excluding the product currently being viewed.
- **Layers touched:** Frontend (rail rendering, exclusion logic) + Backend (category-based lookup can reuse the existing `GET /api/products?category=` endpoint client-side, or a new `GET /api/products/:id/related` endpoint if server-side logic is preferred).
- **Acceptance criteria:**
  - AC1: Viewing a phone's detail page shows only other phones in the "You may also like" rail, never laptops or monitors.
  - AC2: The current product never appears in its own related-products rail.
  - AC3: If fewer than the target number of same-category alternatives exist, the rail shows only what's available rather than erroring or showing placeholders.

### 6.19 SHOP-ST-028 — Catalog Pagination / Infinite Scroll

**As a** shopper, **I want to** page or scroll through a large catalog smoothly, **so that** performance stays good as the product count grows.

- `GET /api/products` gains optional `page` and `pageSize` query parameters; the response includes a total item count so the client can render pagination controls.
- The Home page renders either numbered pagination or an infinite-scroll "load more" pattern once the catalog exceeds one page (e.g. more than 24 products).
- Category filtering and pagination compose together — changing the category filter resets to page 1 of the filtered set.
- **Layers touched:** Frontend (pagination/infinite-scroll controls) + Backend (`GET /api/products` extended with `page`/`pageSize` and total count).
- **Acceptance criteria:**
  - AC1: With a catalog larger than one page, only `pageSize` products render initially, with a visible control to see more.
  - AC2: Switching category filters while on page 2+ returns the view to page 1 of the newly filtered results.
  - AC3: With today's catalog size (8 products), no pagination controls are shown — everything fits on one page.

### 6.20 SHOP-ST-029 — Gift Cards & Store Credit

**As a** shopper, **I want to** redeem a gift card or store credit at checkout, **so that** I can pay partially or fully without a card.

- A gift card has a unique code and a remaining balance. Redeeming it at checkout reduces the order total by up to the card's balance (never below $0) and decrements the card's stored balance by the amount applied.
- Checkout form gains a "Gift card code" field, separate from the existing coupon field; both can apply to the same order, with a clearly documented order of operations (e.g. coupon discount applied to subtotal first, then gift card applied to the discounted total).
- Invalid, unknown, or exhausted ($0 balance) gift card codes are rejected with a clear inline error, following the same pattern as today's "Invalid coupon code".
- **Layers touched:** Frontend (gift card input field on Checkout) + Backend (gift card balance store, redemption logic applied in `POST /api/cart/:sessionId/checkout`).
- **Acceptance criteria:**
  - AC1: Applying a gift card with a balance greater than the order total pays the order in full and leaves a reduced balance on the card for future use.
  - AC2: Applying a gift card with a balance less than the order total reduces the total by exactly the card's balance; the remaining amount is still due.
  - AC3: An unknown/invalid gift card code shows an error and does not change the order total.
  - AC4: A gift card with $0 remaining balance is rejected as invalid/exhausted, not silently accepted as a $0 discount.

### 6.21 SHOP-ST-030 — Multiple Shipping Options

**As a** shopper, **I want to** choose a shipping speed at checkout, **so that** I can trade off cost against delivery time.

- Checkout form gains a required shipping-method selector (e.g. Standard — free or low cost, Express — higher cost), each with a displayed cost and estimated delivery window.
- The selected shipping cost is added to the order total as part of the server-side checkout calculation, applied after coupon/gift-card discounts on the product subtotal.
- Order confirmation itemizes the chosen shipping method and its cost as a separate line from the product subtotal.
- **Layers touched:** Frontend (shipping method selector on Checkout, itemized confirmation display) + Backend (shipping cost table, added to total calculation in `POST /api/cart/:sessionId/checkout`).
- **Acceptance criteria:**
  - AC1: Selecting Standard vs Express shipping changes the displayed and charged total accordingly.
  - AC2: Order confirmation shows subtotal, discount, shipping cost, and final total as distinct line items.
  - AC3: "Place Order" cannot be submitted without a shipping method selected, following the same required-field pattern as the other checkout fields.

### 6.22 SHOP-ST-031 — Tax Calculation by Region

**As a** shopper, **I want to** see tax calculated based on my shipping country, **so that** the total I pay reflects applicable tax.

- A region-to-tax-rate table (mirroring the existing coupon-rate map pattern in `applyDiscount`) is applied to the post-discount subtotal based on the Country field entered at checkout.
- Tax is shown as its own line item on the order confirmation, separate from subtotal, discount, and shipping.
- Countries not present in the table default to a configurable rate (e.g. 0%) rather than blocking checkout.
- **Layers touched:** Frontend (tax line on order confirmation) + Backend (region→tax-rate table, applied in `POST /api/cart/:sessionId/checkout`).
- **Acceptance criteria:**
  - AC1: Checking out with a country that has a defined tax rate adds the correct tax amount to the final total.
  - AC2: Checking out with an unrecognized country applies the default rate and does not block order placement.
  - AC3: Tax is computed on the post-discount subtotal, never on the pre-discount price.

### 6.23 SHOP-ST-032 — Order Cancellation, Returns & Refunds

**As a** customer, **I want to** cancel a recent order or request a return, **so that** I can get a refund when something isn't right.

- Depends on SHOP-ST-012 (Order History) being implemented first, since there must be a persisted order to act on.
- From an order's detail view, a "Cancel order" action is available within a defined window (e.g. before it ships, or within N hours of placement); outside that window, a "Request return" action is offered instead, available up to a defined number of days post-delivery.
- Cancelling or returning an order moves it to a `Cancelled` or `Return Requested` status and triggers a mocked refund of the order total (consistent with this app having no real payment gateway).
- **Layers touched:** Frontend (Cancel/Request return actions on Order History detail view) + Backend (new `POST /api/orders/:orderId/cancel`, `/return`, order status transitions, mocked refund).
- **Acceptance criteria:**
  - AC1: Cancelling an order within the allowed window sets its status to "Cancelled" and shows a refund confirmation.
  - AC2: Attempting to cancel an order outside the allowed window shows "Request return" instead of "Cancel order".
  - AC3: If Inventory (SHOP-ST-022) is also implemented, a cancelled/returned order's items restore to stock; otherwise stock is unaffected.

### 6.24 SHOP-ST-033 — Downloadable Invoice / Receipt (PDF)

**As a** customer, **I want to** download a PDF invoice for my order, **so that** I have a record for expenses or warranty purposes.

- Order Confirmation (and Order History, once SHOP-ST-012 exists) gains a "Download invoice" action that generates a PDF with order ID, date, line items, subtotal, discounts, tax, shipping, and total.
- Can be generated client-side from already-available order data, or via a new `GET /api/orders/:orderId/invoice` endpoint.
- **Layers touched:** Frontend ("Download invoice" action, client-side or server-generated PDF rendering) + Backend (optional `GET /api/orders/:orderId/invoice` endpoint if server-side PDF generation is chosen; authorization check against the requesting user).
- **Acceptance criteria:**
  - AC1: Clicking "Download invoice" on a completed order produces a PDF containing every line item from that order.
  - AC2: The invoice's total matches the total shown on the Order Confirmation screen exactly, to the cent.
  - AC3: Requesting an invoice for a non-existent or unauthorized order ID is rejected with a clear error, not a blank/broken PDF.

### 6.25 SHOP-ST-034 — Email Verification on Signup

**As a** product owner, **I want** new accounts to verify their email, **so that** fake/bot account creation is reduced.

- Signup form gains a required Email field (today's signup only collects username/password).
- On signup, a mocked verification link or code is generated; the account is marked `unverified` until confirmed via a `/verify-email?token=...` route or a code-entry screen.
- Whether an unverified account can log in at all (blocked outright) or logs in with a persistent "please verify your email" banner must be decided and documented before implementation.
- **Layers touched:** Frontend (Email field on Signup, `/verify-email` screen, unverified-state banner) + Backend (Email field on User, verification token generation/validation, `unverified` status).
- **Acceptance criteria:**
  - AC1: Signing up creates the account in an "unverified" state — it is never silently marked verified.
  - AC2: Visiting a valid verification link or entering a valid code marks the account verified and confirms this to the user.
  - AC3: An expired or invalid verification token shows a clear error and offers to resend a new one.
  - AC4: Logging into an unverified account (if blocked by design) shows a specific "please verify your email" error, distinct from "invalid credentials".

### 6.26 SHOP-ST-035 — Two-Factor Authentication (2FA)

**As a** user, **I want to** enable a second login factor, **so that** my account is harder to compromise.

- A user can opt in to 2FA from an account settings area (itself new, since none exists today) using a TOTP app or an emailed one-time code.
- With 2FA enabled, login becomes two-step: valid username/password first, then a 6-digit code prompt before a session/token is issued.
- A recovery-code set or an account-recovery path must exist for users who lose access to their second factor.
- **Layers touched:** Frontend (2FA opt-in settings UI, code-entry prompt at login) + Backend (TOTP secret/recovery-code storage, two-step login validation).
- **Acceptance criteria:**
  - AC1: With 2FA enabled, correct username/password alone does not log the user in — a code prompt appears next.
  - AC2: A valid 6-digit code completes login; an invalid or expired code is rejected and does not log the user in.
  - AC3: A user without 2FA enabled logs in exactly as today, in a single step.
  - AC4: A documented recovery path exists for a user who has lost access to their second factor.

### 6.27 SHOP-ST-036 — Social / OAuth Login

**As a** user, **I want to** log in with an existing Google (or similar) account, **so that** I don't need to create a new password.

- Login and Signup pages gain a "Continue with Google" (or chosen provider) button using standard OAuth2/OIDC.
- A first-time OAuth login auto-creates a ShopNest account with no separate password, linked by the provider's unique user ID and verified email.
- A username collision between an OAuth-derived account and an existing local account must be linked or disambiguated explicitly, never silently overwritten.
- **Layers touched:** Frontend ("Continue with Google" button on Login/Signup) + Backend (OAuth2/OIDC callback handling, account creation/linking by provider user ID).
- **Acceptance criteria:**
  - AC1: Completing the provider's consent flow logs the user into ShopNest and shows their name in the nav bar.
  - AC2: A second login via the same provider account reuses the same ShopNest account rather than creating a duplicate.
  - AC3: Cancelling the provider's consent screen returns to Login with no account created and no stuck/error state.

### 6.28 SHOP-ST-037 — Remember Me & Session Expiry

**As a** user, **I want** control over how long I stay logged in, **so that** shared devices and my own convenience are both supported.

- Login form gains a "Remember me" checkbox: checked = long-lived session (e.g. 30 days); unchecked = session-only (cleared when the browser closes).
- Independent of the checkbox, every session expires server-side after a defined absolute timeout, after which the user must log in again.
- Logout immediately invalidates the session regardless of how it was created.
- **Layers touched:** Frontend ("Remember me" checkbox on Login) + Backend (session/token expiry enforcement, distinct short/long timeout handling).
- **Acceptance criteria:**
  - AC1: Logging in with "Remember me" checked and reopening the browser later keeps the user logged in; unchecked, closing the browser logs them out.
  - AC2: A session older than its configured timeout is treated as logged-out on the next request, even if stale client-side data remains.
  - AC3: Logout immediately invalidates the session regardless of the "remember me" setting used at login.

### 6.29 SHOP-ST-038 — Role-Based Access Control (RBAC)

**As a** product owner, **I want** distinct customer/support/admin roles, **so that** privileged actions like catalog management aren't available to regular shoppers.

- Each user record gains a `role` (e.g. `customer`, `support`, `admin`); the default role on signup is `customer`.
- Admin-only routes/actions (e.g. SHOP-ST-017 Catalog Management) check the logged-in user's role **server-side** and reject with `403` for non-admins, not merely hide the UI control.
- The exact permission matrix (what `support` can view vs. change) must be documented before implementation.
- **Layers touched:** Frontend (role-conditional UI visibility) + Backend (`role` field on User, server-side authorization checks on admin-only endpoints — the primary enforcement point).
- **Acceptance criteria:**
  - AC1: A `customer`-role user calling an admin-only endpoint directly (bypassing the UI) receives `403`, not a silent success.
  - AC2: An `admin`-role user sees and can use admin-only UI that `customer`-role users never see.
  - AC3: Role is enforced server-side even when client-side UI hiding is also present.

### 6.30 SHOP-ST-039 — Login Rate-Limiting / Account Lockout

**As a** product owner, **I want** repeated failed logins throttled, **so that** brute-force credential attacks are impractical.

- After a defined number of consecutive failed login attempts for a given username (and/or source), further attempts are temporarily blocked (e.g. 15 minutes) with a distinct "too many attempts" error, separate from "invalid credentials".
- A successful login resets the failed-attempt counter for that username.
- Lockout state and attempt counts are tracked server-side and must not be bypassable by simply retrying immediately.
- **Layers touched:** Frontend (lockout error message on Login) + Backend (failed-attempt counter and lockout window, enforced in `POST /api/auth/login`).
- **Acceptance criteria:**
  - AC1: After the configured number of consecutive failed attempts, the next attempt — even with correct credentials — is rejected with a lockout message.
  - AC2: After the lockout window elapses, a correct login succeeds normally.
  - AC3: A successful login before reaching the threshold resets the failed-attempt count to zero.

### 6.31 SHOP-ST-040 — Loyalty Points / Rewards Program

**As a** shopper, **I want to** earn points on purchases and redeem them for discounts, **so that** I'm rewarded for repeat business.

- Each completed order placed by a logged-in user earns points at a defined rate (e.g. 1 point per $1 of the final paid total).
- A new account page shows the current point balance and a history of earned/redeemed points.
- At checkout, a logged-in user can redeem available points for a discount at a defined conversion rate (e.g. 100 points = $1), applied similarly to a coupon.
- **Layers touched:** Frontend (account points balance/history page, redeem-at-checkout control) + Backend (points ledger per user, earn-on-checkout and redeem-on-checkout logic).
- **Acceptance criteria:**
  - AC1: Completing a $100 order at the default rate credits the expected number of points to the user's balance.
  - AC2: Redeeming points at checkout reduces the total and deducts the redeemed amount from the balance; the balance can never go negative.
  - AC3: A guest (not logged in) checkout neither earns nor redeems points, and this is communicated clearly (e.g. "Log in to earn points").

### 6.32 SHOP-ST-041 — Abandoned Cart Reminder

**As a** product owner, **I want to** remind shoppers who leave items in their cart, **so that** we recover more sales.

- If a cart has items but no checkout occurs for a defined period of inactivity (e.g. 24h), a reminder is triggered — implemented as a mocked/logged "reminder sent" event rather than a real email, keeping it testable without real email infrastructure.
- Reminder logic fires at most once per abandoned cart within a cooldown period, to avoid repeat spamming.
- **Layers touched:** Backend only — inactivity detection and the mocked reminder/log event are entirely server-side; no new frontend UI is required for this story (the reminder itself is the deliverable, not a UI screen).
- **Acceptance criteria:**
  - AC1: A cart left untouched past the inactivity threshold triggers exactly one reminder event, verifiable via a test hook/log.
  - AC2: Completing checkout before the threshold prevents any reminder from firing for that cart.
  - AC3: A second inactivity period on the same cart does not fire a duplicate reminder within the cooldown window.

### 6.33 SHOP-ST-042 — Product Q&A

**As a** shopper, **I want to** ask a question about a product and see answers, **so that** I can get information not covered in the description.

- Product Detail page gains a Q&A section: logged-in users can submit a question; any user (or a designated `support`/`admin` role, if SHOP-ST-038 exists) can submit an answer.
- Questions and answers list most-recent-first per product, independent of Reviews (SHOP-ST-014).
- **Layers touched:** Frontend (Q&A section on Product Detail, question/answer submission) + Backend (new `GET/POST /api/products/:id/questions`, nested answers storage).
- **Acceptance criteria:**
  - AC1: Submitting a question while logged in adds it to that product's question list immediately.
  - AC2: Attempting to submit a question while logged out is blocked with a prompt to log in.
  - AC3: An answer submitted to a question appears nested under that specific question, not as a separate top-level entry.

### 6.34 SHOP-ST-043 — Newsletter Signup

**As a** visitor, **I want to** subscribe to a newsletter, **so that** I hear about new products and promotions.

- An email-only subscribe form (footer and/or a dedicated section) collects an email address and stores it as a subscriber — no account required.
- Duplicate subscriptions (same email submitted twice) are handled idempotently: no duplicate entries, and no error shown to the user on the second attempt.
- An unsubscribe path is documented, even if implemented as a simple mocked link for this demo app.
- **Layers touched:** Frontend (subscribe form in footer/section) + Backend (new `POST /api/newsletter/subscribe`, subscriber store with idempotent-by-email writes).
- **Acceptance criteria:**
  - AC1: Submitting a valid, new email address shows a confirmation message and adds it to the subscriber list.
  - AC2: Submitting an already-subscribed email shows the same confirmation (idempotent), not an error.
  - AC3: Submitting an empty or malformed email is rejected with a clear inline error before any API call is made.

## 7. Known Limitations of the Current Build (for QA awareness)

These are intentional characteristics of a lightweight demo app, not implementation bugs — but they affect how test cases should be written:

1. **No persistence** — server restart wipes all signups, carts, and the fact that any order was ever placed.
2. **No auth enforcement** — `/cart`, `/checkout`, and all pages are reachable without logging in; login only changes nav display.
3. **Login token is unused** — the `token` returned by login is never sent on subsequent requests; there's no logout-invalidation or session expiry to test.
4. **Cart is session-based, not user-based** — logging in/out does not affect cart contents; two different logged-in users on the same browser share one cart.
5. **Plaintext passwords** — acceptable for this demo context only; should never be used as a reference for real systems.
6. **Product Detail page has no "not found" UI** — an invalid product ID just renders a blank area under "Back to products" rather than a 404 message.
7. **Contact form shows no validation error** — submitting with an empty field silently does nothing instead of surfacing an inline error.
8. **Checkout route is not guarded against an empty cart** — navigating directly to `/checkout` with nothing in the cart is possible; the Place Order button would then fail server-side with "Cart is empty", surfaced as a generic checkout error.
9. **Expiry month/year and CVV (if added later) are decorative** — currently there's no CVV field at all, and month/year are collected but never validated (no format check, no "not expired" check).

## 8. Non-Functional Notes

- **Testability:** every interactive element carries a stable `data-testid` — the intended primary locator strategy for UI automation.
- **Test layers already in the repo:** Vitest unit tests for cart/pricing logic (`server/`), Vitest + React Testing Library component tests (`client/`) — see [README.md](../README.md).
- **Performance/scale:** not a concern for this app's purpose; in-memory data structures do not need to scale beyond demo/test usage.
- **Browser support:** no explicit cross-browser requirement stated; built with standard React/Vite tooling (modern evergreen browsers assumed).

## 9. Traceability Summary

| Story | Status | Layers | Primary route(s) | Primary `data-testid`s | API endpoint(s) |
|---|---|---|---|---|---|
| SHOP-ST-001 Contact Us | ✅ Implemented | FE only *(gap — see §7.7)* | `/contact` | `contact-email`, `contact-name`, `contact-message`, `contact-submit`, `contact-sent` | *(none — client-only)* |
| SHOP-ST-002 Wishlist | 🔜 Backlog | FE + BE | `/wishlist` (future) | — | `/api/wishlist/:sessionId/*` (future) |
| SHOP-ST-003 Catalog Browsing | ✅ Implemented | FE + BE | `/` | `product-grid`, `filter-*`, `product-{id}`, `add-to-cart-{id}` | `GET /api/products` |
| SHOP-ST-004 Product Detail | ✅ Implemented | FE + BE | `/product/:id` | `product-detail-page`, `pdp-add-to-cart` | `GET /api/products/:id` |
| SHOP-ST-005 Signup | ✅ Implemented | FE + BE | `/signup` | `signup-username`, `signup-password`, `signup-submit`, `signup-error`, `signup-success` | `POST /api/auth/signup` |
| SHOP-ST-006 Login/Logout | ✅ Implemented | FE + BE | `/login` | `login-username`, `login-password`, `login-submit`, `login-error`, `nav-logout` | `POST /api/auth/login` |
| SHOP-ST-007 Cart Management | ✅ Implemented | FE + BE | `/cart` | `cart-page`, `cart-item-{id}`, `cart-remove-{id}`, `cart-total`, `cart-checkout` | `GET/POST /api/cart/:sessionId/*` |
| SHOP-ST-008 Checkout | ✅ Implemented | FE + BE | `/checkout` | `checkout-*`, `place-order`, `order-confirmation` | `POST /api/cart/:sessionId/checkout` |
| SHOP-ST-009 Coupons | ✅ Implemented | FE + BE *(sub-capability of SHOP-ST-008)* | `/checkout` | `coupon-input` | `POST /api/cart/:sessionId/checkout` |
| SHOP-ST-010 About Us | ✅ Implemented | FE only *(no BE needed)* | `/about` | `about-page` | *(none)* |
| SHOP-ST-011 Cart Qty UI | 🔜 Backlog | FE only *(BE exists)* | `/cart` (future) | `cart-qty-{id}` (future) | `POST /api/cart/:sessionId/update` (exists, unused) |
| SHOP-ST-012 Order History | 🔜 Backlog | FE + BE | `/orders` (future) | — | `GET /api/orders*` (future) |
| SHOP-ST-013 Product Search | 🔜 Backlog | FE + BE | `/` (extended) | `search-box` (future) | `GET /api/products?q=` (future) |
| SHOP-ST-014 Reviews & Ratings | 🔜 Backlog | FE + BE | `/product/:id` (extended) | — | `/api/products/:id/reviews` (future) |
| SHOP-ST-015 Password Reset | 🔜 Backlog | FE + BE | `/forgot-password`, `/reset-password` (future) | — | `/api/auth/forgot-password`, `/reset-password` (future) |
| SHOP-ST-016 Payment Gateway | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | new payment-auth endpoint (future) |
| SHOP-ST-017 Admin/Catalog Mgmt | 🔜 Backlog | FE + BE | `/admin/products` (future) | — | `POST/PUT /api/products*` (future) |
| SHOP-ST-018 Saved Addresses | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | `/api/users/:id/addresses` (future) |
| SHOP-ST-019 Order Notification | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | notification event hook (future) |
| SHOP-ST-020 Account/Cart Linking | 🔜 Backlog | FE + BE | `/login` (extended) | — | cart-merge logic (future) |
| SHOP-ST-021 Sort & Price Filter | 🔜 Backlog | FE + BE | `/` (extended) | — | `GET /api/products` (extended) |
| SHOP-ST-022 Inventory/Stock | 🔜 Backlog | FE + BE | `/`, `/product/:id` (extended) | — | `addToCart` stock check (future) |
| SHOP-ST-023 Multi-Coupon Engine | 🔜 Backlog | FE (minor) + BE | `/checkout` (extended) | — | coupon rules engine (future) |
| SHOP-ST-024 Product Variants | 🔜 Backlog | FE + BE | `/product/:id` (extended) | — | Product variant data (future) |
| SHOP-ST-025 Product Comparison | 🔜 Backlog | FE only | `/compare` (future) | — | *(uses existing `GET /api/products*`)* |
| SHOP-ST-026 Recently Viewed | 🔜 Backlog | FE only | `/` (extended) | — | *(none — localStorage)* |
| SHOP-ST-027 Related Products | 🔜 Backlog | FE + BE | `/product/:id` (extended) | — | `GET /api/products?category=` (reused) or new |
| SHOP-ST-028 Catalog Pagination | 🔜 Backlog | FE + BE | `/` (extended) | — | `GET /api/products` (extended) |
| SHOP-ST-029 Gift Cards | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | checkout (extended) |
| SHOP-ST-030 Shipping Options | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | checkout (extended) |
| SHOP-ST-031 Tax Calculation | 🔜 Backlog | FE + BE | `/checkout` (extended) | — | checkout (extended) |
| SHOP-ST-032 Cancellation/Returns | 🔜 Backlog | FE + BE | `/orders` (future, extended) | — | `/api/orders/:id/cancel`, `/return` (future) |
| SHOP-ST-033 Downloadable Invoice | 🔜 Backlog | FE + BE (optional) | order confirmation / `/orders` | — | `GET /api/orders/:id/invoice` (future, optional) |
| SHOP-ST-034 Email Verification | 🔜 Backlog | FE + BE | `/signup` (extended) | — | `/api/auth/*` (extended) |
| SHOP-ST-035 Two-Factor Auth | 🔜 Backlog | FE + BE | `/login` (extended) | — | `/api/auth/*` (extended) |
| SHOP-ST-036 Social/OAuth Login | 🔜 Backlog | FE + BE | `/login`, `/signup` (extended) | — | OAuth2/OIDC callback (future) |
| SHOP-ST-037 Remember Me/Expiry | 🔜 Backlog | FE + BE | `/login` (extended) | — | session/token expiry (future) |
| SHOP-ST-038 RBAC | 🔜 Backlog | FE (minor) + BE | admin areas (future) | — | server-side role checks (future) |
| SHOP-ST-039 Login Rate-Limiting | 🔜 Backlog | FE (minor) + BE | `/login` (extended) | — | `POST /api/auth/login` (extended) |
| SHOP-ST-040 Loyalty Points | 🔜 Backlog | FE + BE | `/checkout`, account page (future) | — | points ledger (future) |
| SHOP-ST-041 Abandoned Cart Reminder | 🔜 Backlog | BE only | — | — | inactivity/reminder event (future) |
| SHOP-ST-042 Product Q&A | 🔜 Backlog | FE + BE | `/product/:id` (extended) | — | `/api/products/:id/questions` (future) |
| SHOP-ST-043 Newsletter Signup | 🔜 Backlog | FE + BE | footer (extended) | — | `POST /api/newsletter/subscribe` (future) |

## 10. TODO / TBD — Platform & Non-Functional Enhancements (to be elaborated later)

These were identified as valuable but are **not yet detailed** into stories with acceptance criteria — intentionally deferred per product decision, to be expanded in a later pass before being created in SpurQuality:

- **Accessibility (WCAG 2.1 AA) pass** — keyboard navigation, ARIA roles/labels, screen-reader support, focus management, color contrast.
- **Internationalization (i18n) & multi-currency** — translated UI strings, locale-aware formatting, currency conversion/display.
- **Feature flags system** — toggle features per environment/user cohort, to support gradual rollout and flagged-feature testing.
- **Analytics / event tracking hooks** — verifiable tracking events on key actions (add-to-cart, checkout, signup) for analytics-QA scenarios.
- **Dark mode / theme toggle** — user-switchable light/dark theme, persisted per browser.
- **CAPTCHA on signup/login** — bot-mitigation challenge, to support abuse/bot-testing scenarios.
- **GDPR cookie-consent banner** — consent capture and preference storage for cookie/tracking usage.

## 11. Epics

All 43 stories in §4 and §6 roll up into 7 functional epics, grouped by business capability rather than by implementation layer or testing type. This intentionally does **not** follow the pattern of the pre-existing `SHOP-EP-001` ("ShopNest Storefront - End-to-End Test Automation Coverage") already in SpurQuality: that epic groups the *entire application* under one umbrella framed around test-automation scope, which doesn't let a team plan, estimate, or deliver incrementally by capability. `SHOP-EP-001` is left untouched in SpurQuality, but none of the 43 stories are linked to it — they're linked to the epics below instead.

Each epic below is sized to be independently plannable (a team could deliver it, demo it, and call it "shipped" on its own) and is a mix of implemented and backlog stories except where noted.

### 11.1 SHOP-EP-002 — Product Catalog & Discovery

**Goal:** Let a shopper find the right product as efficiently as possible — browse, search, filter, compare, and discover related items — on a catalog that's backed by real data rather than a static mock-up.

**Status:** In Progress (2 of 11 stories already implemented)

**Stories (11):**
- SHOP-ST-003 — Product Catalog Browsing ✅ Implemented
- SHOP-ST-004 — Product Detail View ✅ Implemented
- SHOP-ST-013 — Product Search 🔜
- SHOP-ST-017 — Admin / Catalog Management 🔜
- SHOP-ST-021 — Sorting & Price Filtering 🔜
- SHOP-ST-022 — Inventory / Stock Limits 🔜
- SHOP-ST-024 — Product Variants 🔜
- SHOP-ST-025 — Product Comparison Tool 🔜
- SHOP-ST-026 — Recently Viewed Products 🔜
- SHOP-ST-027 — Related / Recommended Products 🔜
- SHOP-ST-028 — Catalog Pagination / Infinite Scroll 🔜

### 11.2 SHOP-EP-003 — Account, Identity & Security

**Goal:** Let a shopper create and control a trustworthy account — sign up, authenticate, recover access, and manage their profile — with security postures (2FA, rate-limiting, RBAC) appropriate for a real storefront rather than a cosmetic demo login.

**Status:** In Progress (2 of 10 stories already implemented)

**Stories (10):**
- SHOP-ST-005 — User Signup ✅ Implemented
- SHOP-ST-006 — User Login / Logout ✅ Implemented
- SHOP-ST-015 — Password Reset / Forgot Password 🔜
- SHOP-ST-018 — Saved Shipping Addresses 🔜
- SHOP-ST-034 — Email Verification on Signup 🔜
- SHOP-ST-035 — Two-Factor Authentication (2FA) 🔜
- SHOP-ST-036 — Social / OAuth Login 🔜
- SHOP-ST-037 — Remember Me & Session Expiry 🔜
- SHOP-ST-038 — Role-Based Access Control (RBAC) 🔜
- SHOP-ST-039 — Login Rate-Limiting / Account Lockout 🔜

### 11.3 SHOP-EP-004 — Cart & Wishlist

**Goal:** Let a shopper collect and manage the products they're interested in — right now in a cart, or for later in a wishlist — with state that behaves predictably across guest and logged-in sessions.

**Status:** In Progress (1 of 4 stories already implemented)

**Stories (4):**
- SHOP-ST-007 — Shopping Cart Management ✅ Implemented
- SHOP-ST-002 — Wishlist — Save Products for Later 🔜
- SHOP-ST-011 — Cart Quantity Adjustment in UI 🔜
- SHOP-ST-020 — Account/Cart Linking on Login 🔜

### 11.4 SHOP-EP-005 — Checkout, Payments & Promotions

**Goal:** Let a shopper complete a purchase with confidence — real payment processing, accurate pricing (coupons, gift cards, tax, shipping) — replacing today's cosmetic checkout form with production-grade commerce logic.

**Status:** In Progress (2 of 7 stories already implemented)

**Stories (7):**
- SHOP-ST-008 — Checkout & Order Placement ✅ Implemented
- SHOP-ST-009 — Coupon / Discount Codes ✅ Implemented
- SHOP-ST-016 — Real Payment Gateway Integration (Sandbox) 🔜
- SHOP-ST-023 — Multi-Coupon Rules Engine 🔜
- SHOP-ST-029 — Gift Cards & Store Credit 🔜
- SHOP-ST-030 — Multiple Shipping Options 🔜
- SHOP-ST-031 — Tax Calculation by Region 🔜

### 11.5 SHOP-EP-006 — Order Management & Fulfillment

**Goal:** Give a shopper visibility and control over an order after it's placed — history, confirmation, cancellation/returns, and a downloadable record — none of which exist today since orders are currently discarded immediately after checkout.

**Status:** To Do (0 of 4 stories implemented — depends on order persistence, which doesn't exist yet)

**Stories (4):**
- SHOP-ST-012 — Order History ("My Orders") 🔜
- SHOP-ST-019 — Order Confirmation Notification Hook 🔜
- SHOP-ST-032 — Order Cancellation, Returns & Refunds 🔜 *(depends on SHOP-ST-012)*
- SHOP-ST-033 — Downloadable Invoice / Receipt (PDF) 🔜

### 11.6 SHOP-EP-007 — Customer Engagement & Retention

**Goal:** Give shoppers reasons to come back and engage beyond a single transaction — reviews, product Q&A, loyalty rewards, re-engagement nudges, and a newsletter — turning one-time visits into a relationship.

**Status:** To Do (0 of 5 stories implemented)

**Stories (5):**
- SHOP-ST-014 — Product Reviews & Ratings 🔜
- SHOP-ST-040 — Loyalty Points / Rewards Program 🔜
- SHOP-ST-041 — Abandoned Cart Reminder 🔜
- SHOP-ST-042 — Product Q&A 🔜
- SHOP-ST-043 — Newsletter Signup 🔜

### 11.7 SHOP-EP-008 — Content & Support Pages

**Goal:** Give visitors the informational and support content expected of any storefront — who ShopNest is and a way to reach out — independent of the shopping flow itself.

**Status:** Ready To Test (both stories already implemented)

**Stories (2):**
- SHOP-ST-001 — Contact Us Module - Form Submission ✅ Implemented
- SHOP-ST-010 — About Us Page ✅ Implemented

### 11.8 Epic Coverage Check

11 + 10 + 4 + 7 + 4 + 5 + 2 = **43 stories**, matching the total story count in §4 and §6 exactly — every story belongs to exactly one epic, with no gaps and no double-counting.
