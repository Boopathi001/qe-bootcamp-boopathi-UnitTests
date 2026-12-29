# SHOP-ST-035: Two-Factor Authentication (2FA)

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a user, I want a second login factor, so that my account is harder to compromise.

## Current Behaviour
Username and password return a mock token at once. There is no account settings page.

## Scope
**In:** settings page, opt-in and disable, TOTP (proposed over emailed codes), recovery codes, two-step login.
**Out:** SMS, hardware keys, mandatory 2FA.

## Business Rules
- **BR1:** 2FA is optional; without it login is unchanged.
- **BR2:** With it, no session token is issued until a valid 6-digit code.
- **BR3 (proposed):** Enrolment completes only after one valid code.
- **BR4 (proposed):** 10 single-use recovery codes, shown once.
- **BR5 (proposed):** The interim login challenge expires after 5 minutes and allows 5 attempts.

## API Contract (proposed)
`POST /api/auth/login` returns `{ twoFactorRequired, challengeId }` when enabled; `POST /api/auth/2fa/verify` `{ challengeId, code }` returns the token; `POST /api/auth/2fa/setup`, `/enable`, `/disable` require authentication.

## UI Elements (proposed test IDs)
`settings-page`, `twofa-enable`, `twofa-secret`, `twofa-confirm-code`, `twofa-recovery-codes`, `twofa-disable`, `login-code`, `login-code-submit`, `login-code-error`

## Acceptance Criteria
- **AC1:** With 2FA on, correct credentials lead to a code prompt, not a session.
- **AC2:** A valid code completes login; an invalid or expired code does not.
- **AC3:** Without 2FA, login is one step.
- **AC4:** A recovery code signs in once; using it again fails.
- **AC5 (proposed):** Disabling 2FA requires a current code.

## Layers Touched
Frontend: settings, Login. Backend: secrets, recovery codes, two-step login.

## Dependencies
The mock token (`mock-token-<id>`) can be guessed, so 2FA can be bypassed until real sessions exist (ST-037).

## Open Questions
- How will automated tests obtain codes (shared test secret)?
- Does a password reset (ST-015) bypass 2FA?
