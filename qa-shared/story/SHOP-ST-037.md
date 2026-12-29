# SHOP-ST-037: Remember Me & Session Expiry

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a user, I want control over how long I stay logged in, so that shared devices and convenience are both covered.

## Current Behaviour
The user and `mock-token-<id>` are kept in `localStorage` indefinitely. The token is sent with requests but never expires, and logout only clears the browser.

## Scope
**In:** "Remember me" checkbox, server-side sessions with expiry, logout that revokes.
**Out:** device list, "log out everywhere".

## Business Rules
- **BR1:** Checked: lasts 30 days. Unchecked: ends when the browser closes.
- **BR2:** Every session has a server-side absolute timeout (proposed: 30 days remembered, 8 hours otherwise).
- **BR3:** Logout invalidates the session immediately.
- **BR4 (proposed):** Tokens are random, replacing the guessable mock token.

## API Contract (proposed)
`POST /api/auth/login` accepts `rememberMe`; `POST /api/auth/logout` returns 204; expired or revoked tokens get 401.

## UI Elements (proposed test IDs)
`login-remember`, `session-expired-message`

## Acceptance Criteria
- **AC1:** Remembered users are still logged in after reopening the browser; others are not.
- **AC2:** An expired session is treated as logged out on the next request, even with stale browser data.
- **AC3:** Logout invalidates the token in both modes.
- **AC4 (proposed):** On a 401 the client clears the user and shows a login prompt.

## Layers Touched
Frontend: Login, session utility, API client, nav. Backend: session store, `utils/auth.js`, reviews route.

## Notes
Existing tests and the order-history and review endpoints depend on `mock-token-<id>` and will need updating. `routes/reviews.js` parses the token separately from `utils/auth.js`; unify them.

## Open Questions
- How will tests simulate expiry (injectable clock or configurable timeout)?
