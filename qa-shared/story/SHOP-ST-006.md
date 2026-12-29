# SHOP-ST-006: User Login / Logout

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Implemented

**User Story:** As a registered user, I want to log in and out, so that the app recognizes me.

## Behaviour (as built)
Login stores `{ id, username, token }` in `localStorage` and goes to `/`. The nav then shows My Orders, the username and Logout. The token is sent as a bearer header and is required by order history and reviews. Seed accounts: `testuser`/`Test@123`, `demo`/`Demo@123`.

## API Contract
`POST /api/auth/login` returns `200 { id, username, token }`, `400 Username and password are required`, or `401 Invalid username or password`.

## UI Elements
`login-page`, `login-username`, `login-password`, `login-submit`, `login-error`, `login-forgot-password`, `nav-username`, `nav-logout`, `nav-orders`, `nav-login`, `nav-signup`

## Acceptance Criteria
- **AC1:** `testuser`/`Test@123` logs in; the nav shows "testuser" and Logout.
- **AC2:** Wrong credentials show "Invalid username or password" without leaving the page.
- **AC3:** Logout clears the user, goes to `/login` and restores Sign up and Login.
- **AC4:** An empty field shows "Username and password are required".
- **AC5:** A logged-out visit to `/orders` redirects to `/login`.

## Layers Touched
Frontend: `pages/Login.jsx`, nav in `App.jsx`, `RequireLogin`. Backend: `routes/auth.js`.

## Known Limitations
The mock token is guessable and never expires. Login does not change the cart.
