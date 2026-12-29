# SHOP-ST-034: Email Verification on Signup

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a product owner, I want new accounts to verify their email, so that fake accounts are reduced.

## Current Behaviour
Signup collects username and password only.

## Scope
**In:** required Email field, mocked verification link, `/verify-email`, resend.
**Out:** real email, changing email later.

## Business Rules
- **BR1:** New accounts start unverified.
- **BR2 (proposed):** Unverified users can log in but see a "Please verify your email" banner.
- **BR3 (proposed):** Tokens are single-use and expire after 24 hours; resending revokes the old one.
- **BR4 (proposed):** Email must be well formed and unique, ignoring case.
- **BR5 (proposed):** Seed accounts are already verified.

## API Contract (proposed)
`POST /api/auth/signup` `{ username, email, password }`; `POST /api/auth/verify-email` `{ token }`; `POST /api/auth/resend-verification`.

## UI Elements (proposed test IDs)
`signup-email`, `signup-verify-link`, `verify-email-page`, `verify-success`, `verify-error`, `verify-resend`, `unverified-banner`

## Acceptance Criteria
- **AC1:** A new account is unverified.
- **AC2:** A valid link marks it verified and says so.
- **AC3:** An expired or invalid token shows an error and offers a resend.
- **AC4:** If the team chooses to block unverified login instead of BR2, it returns a specific "please verify your email" error, not "invalid credentials".
- **AC5 (proposed):** A missing, malformed or duplicate email is rejected.

## Layers Touched
Frontend: Signup, verify screen, banner. Backend: user model, signup, token store.

## Open Questions
- **Must be decided before build:** block unverified login, or banner (BR2)?

## Notes
Changing the signup contract breaks existing signup tests. Could reuse the token pattern from password reset (ST-015).
