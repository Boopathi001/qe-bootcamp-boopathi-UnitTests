# SHOP-ST-043: Newsletter Signup

**Epic:** SHOP-EP-007 Customer Engagement & Retention
**Status:** Backlog

**User Story:** As a visitor, I want to subscribe to a newsletter, so that I hear about new products and promotions.

## Current Behaviour
The footer has links only.

## Scope
**In:** email form in the footer, subscriber store, documented mocked unsubscribe link.
**Out:** sending newsletters, double opt-in, preferences.

## Business Rules
- **BR1:** No account needed.
- **BR2:** Subscribing twice creates one entry and shows the same confirmation.
- **BR3 (proposed):** Emails are trimmed and compared ignoring case.
- **BR4:** Invalid input is blocked in the browser and also rejected by the server (proposed).

## API Contract
`POST /api/newsletter/subscribe` `{ email }` returns `200 { message }` for new and existing addresses (proposed), or `400 { error: "Enter a valid email address" }` (proposed wording).

## UI Elements (proposed test IDs)
`newsletter-email`, `newsletter-submit`, `newsletter-success`, `newsletter-error`

## Acceptance Criteria
- **AC1:** A new valid email shows a confirmation and is stored.
- **AC2:** A repeat email shows the same confirmation, with no error or duplicate.
- **AC3:** An empty or malformed email shows an inline error and no API call is made.
- **AC4 (proposed):** The same address in different case is one subscriber.
- **AC5 (proposed):** A direct API call with a bad email returns 400.

## Layers Touched
Frontend: Footer (on every page). Backend: new route and store.

## Open Questions
- How is unsubscribe mocked, and is consent text needed?
- How do tests verify the stored list?
