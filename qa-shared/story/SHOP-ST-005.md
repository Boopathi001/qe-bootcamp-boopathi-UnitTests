# SHOP-ST-005: User Signup

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Implemented

**User Story:** As a visitor, I want to create an account, so that I can log in as a named user.

## Business Rules (as built)
- **BR1:** Username and password are required (checked by the server).
- **BR2:** Usernames must be unique; the match is case-sensitive.
- **BR3:** Accounts are kept in memory and lost on restart.
- **BR4:** Passwords are stored in plain text, acceptable for this demo only.

## API Contract
`POST /api/auth/signup` `{ username, password }` returns `201 { id, username }`, `400 Username and password are required`, or `409 Username already exists`.

## UI Elements
`signup-page`, `signup-username`, `signup-password`, `signup-submit`, `signup-error`, `signup-success`

## Acceptance Criteria
- **AC1:** A new username shows "Account created! Redirecting to login..." and goes to `/login` after about 1.2s.
- **AC2:** An existing username such as `testuser` shows "Username already exists".
- **AC3:** An empty field shows "Username and password are required".
- **AC4:** The new account can log in immediately.

## Layers Touched
Frontend: `pages/Signup.jsx`. Backend: `routes/auth.js`, `data/users.js`.

## Known Limitations
No password rules, and usernames are not trimmed.
