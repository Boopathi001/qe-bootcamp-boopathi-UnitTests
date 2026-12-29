# SHOP-ST-036: Social / OAuth Login

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a user, I want to log in with Google, so that I don't need another password.

## Current Behaviour
Only username and password.

## Scope
**In:** "Continue with Google" on Login and Signup, OAuth2/OIDC authorization-code flow, account creation and linking.
**Out:** other providers, unlinking.

## Business Rules
- **BR1:** First sign-in creates an account with no password, keyed by the provider's user ID.
- **BR2:** Later sign-ins reuse it.
- **BR3:** A username collision is disambiguated (proposed: numeric suffix) and never overwrites an account.
- **BR4 (proposed):** The `state` parameter is checked; provider secrets come from environment variables.

## API Contract (proposed)
`GET /api/auth/google` redirects to the provider; `GET /api/auth/google/callback` creates or finds the user and returns to the client with a session.

## UI Elements (proposed test IDs)
`login-google`, `signup-google`, `oauth-error`

## Acceptance Criteria
- **AC1:** After consent the user is logged in and their name is in the nav.
- **AC2:** A second login reuses the same account.
- **AC3:** Cancelling consent returns to Login with no account and no stuck state.
- **AC4 (proposed):** A callback with a wrong or missing `state` is rejected.
- **AC5 (proposed):** A passwordless account cannot log in through the password form.

## Layers Touched
Frontend: Login, Signup, callback handling. Backend: OAuth routes, user model.

## Open Questions
- Is a mock provider needed for automated tests (recommended)?
- Who owns the Google client credentials?
- How should password reset (ST-015) treat passwordless accounts?
