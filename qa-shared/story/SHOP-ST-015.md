# SHOP-ST-015: Password Reset / Forgot Password

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Implemented in the code (the PRD still lists it as backlog)

**User Story:** As a user who forgot my password, I want to reset it myself, so that I can get back in without support.

## Scope
**In:** "Forgot password?" link, `/forgot-password`, `/reset-password?token=`, mocked delivery.
**Out:** real email, password strength rules, password hashing.

## Business Rules (as built)
- **BR1:** Lookup is by username (accounts have no email).
- **BR2:** Tokens are single-use and expire after 1 hour.
- **BR3:** Known and unknown usernames get the same message and response shape; the unknown one receives a token that was never stored.
- **BR4:** No email is sent: the token and link are shown on screen and returned by the API; real tokens are also logged.

## API Contract (as built)
| Method | Path | Success | Errors (400) |
|---|---|---|---|
| POST | `/api/auth/forgot-password` `{ username }` | `200 { message, resetToken, resetLink }` | `Username is required` |
| POST | `/api/auth/reset-password` `{ token, newPassword }` | `200 { message }` | `Token and new password are required`, `Invalid reset token`, `This reset token has already been used`, `This reset token has expired` |

## UI Elements (as built)
`login-forgot-password`, `forgot-password-page`, `forgot-username`, `forgot-submit`, `forgot-error`, `forgot-confirmation`, `forgot-message`, `forgot-reset-link`, `forgot-token`, `forgot-back-to-login`, `reset-password-page`, `reset-new-password`, `reset-confirm-password`, `reset-submit`, `reset-error`, `reset-success`, `reset-login-link`

## Acceptance Criteria
- **AC1:** A valid username produces a token and the confirmation message.
- **AC2:** With a valid token, the new password works at login immediately and the old one no longer does.
- **AC3:** An expired or used token shows a clear error and changes nothing.
- **AC4:** A non-existent username shows the same message as a real one.
- **AC5:** Mismatched passwords show "Passwords do not match" and send nothing.
- **AC6:** `/reset-password` with no token shows "Reset token is missing. Please request a new reset link."
- **AC7:** A blank username shows "Username is required".

## Layers Touched
Frontend: `ForgotPassword.jsx`, `ResetPassword.jsx`, Login. Backend: `routes/auth.js`, `data/resetTokens.js`.

## Notes and Open Questions
- Because the token is returned to the requester, anyone who knows a username can reset its password. Accepted only as a demo shortcut; never deploy this publicly as is.
- Requesting a new token leaves earlier unused ones valid. Should they be revoked?
