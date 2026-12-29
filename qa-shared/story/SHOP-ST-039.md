# SHOP-ST-039: Login Rate-Limiting / Account Lockout

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a product owner, I want repeated failed logins throttled, so that brute-force attacks are impractical.

## Current Behaviour
Unlimited attempts.

## Scope
**In:** per-username failure counter and lockout.
**Out:** IP-based limits (proposed for later), CAPTCHA.

## Business Rules
- **BR1 (proposed):** 5 consecutive failures lock the username for 15 minutes.
- **BR2:** A successful login resets the counter.
- **BR3:** State is kept on the server.
- **BR4 (proposed):** Unknown usernames are counted the same way, to avoid revealing which exist.
- **BR5 (proposed):** Attempts during a lockout do not extend it.

## API Contract
`POST /api/auth/login` returns `429 { error: "Too many attempts. Try again in 15 minutes." }` (proposed status and wording).

## UI Elements
Reuse `login-error`.

## Acceptance Criteria
- **AC1:** After the threshold, even correct credentials are rejected with the lockout message.
- **AC2:** After the window, a correct login succeeds.
- **AC3:** Success before the threshold resets the count to zero.
- **AC4 (proposed):** Locking one username does not affect others.
- **AC5 (proposed):** An unknown username locks the same way.

## Layers Touched
Frontend: none beyond showing the server message (already done). Backend: `routes/auth.js`.

## Notes
Make threshold and window configurable so tests don't wait 15 minutes. Locking `testuser` or `demo` can disrupt parallel test runs. Anyone can lock another user out; accept or add IP limits.

## Open Questions
- Should a password reset (ST-015) clear the lockout?
