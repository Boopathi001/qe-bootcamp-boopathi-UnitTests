# SHOP-ST-038: Role-Based Access Control (RBAC)

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a product owner, I want customer, support and admin roles, so that privileged actions are not open to shoppers.

## Current Behaviour
All users are equal.

## Scope
**In:** `role` on users, server-side checks, role-conditional UI.
**Out:** custom roles, role-management UI (proposed).

## Business Rules
- **BR1:** New signups are `customer`; the client cannot choose a role.
- **BR2:** Authorization is enforced on the server; hiding UI is not enough.
- **BR3 (proposed):** The role is read from the user record on each request, not trusted from the client.

## Permission Matrix (proposed, needs approval)
| Action | customer | support | admin |
|---|---|---|---|
| Shop, order, review | yes | yes | yes |
| Answer product questions (ST-042) | yes | yes | yes |
| View other users' orders | no | yes | yes |
| Manage catalog (ST-017) | no | no | yes |

## API Contract (proposed)
Login returns `role`. Protected routes return 401 without a session and 403 for an insufficient role.

## Acceptance Criteria
- **AC1:** A customer calling an admin endpoint directly gets 403.
- **AC2:** Admins see admin UI that customers never see.
- **AC3:** Server enforcement applies even when the UI is hidden.
- **AC4 (proposed):** Sending `role: "admin"` at signup creates a customer.
- **AC5 (proposed):** Editing `localStorage.user.role` does not grant access.

## Layers Touched
Frontend: conditional nav and routes. Backend: user model, role middleware.

## Dependencies
Real protection needs unguessable tokens (ST-037): with `mock-token-<id>` anyone can impersonate the admin.

## Open Questions
- Seed admin and support accounts.
