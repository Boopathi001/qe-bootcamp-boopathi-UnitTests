# SHOP-ST-041: Abandoned Cart Reminder

**Epic:** SHOP-EP-007 Customer Engagement & Retention
**Status:** Backlog

**User Story:** As a product owner, I want to remind shoppers about items left in their cart, so that we recover sales.

## Current Behaviour
Carts have no timestamps and are never checked.

## Scope
**In:** last-activity tracking, scheduled check, mocked reminder log and test endpoint.
**Out:** real email or push, any shopper UI.

## Business Rules
- **BR1:** A non-empty cart idle for 24 hours triggers one reminder.
- **BR2:** Checkout or emptying the cart cancels it.
- **BR3 (proposed):** Add, remove and update reset the idle timer; viewing does not.
- **BR4 (proposed):** Cooldown of 7 days per cart.

## API Contract (proposed)
`GET /api/reminders?sessionId=` returns `200 { reminders }`, for test use only.

## Acceptance Criteria
- **AC1:** A cart idle past the threshold logs exactly one reminder.
- **AC2:** Checking out first logs none.
- **AC3:** A second idle period within the cooldown logs no duplicate.
- **AC4 (proposed):** An empty cart never triggers.
- **AC5 (proposed):** Changing the cart just before the threshold restarts the timer.

## Layers Touched
Backend only: cart timestamps, job, reminder log.

## Notes
Make threshold, cooldown and clock configurable; tests can't wait 24 hours. A server restart loses all carts.

## Open Questions
- Should guest carts get reminders? There is no contact address for them (email needs ST-034).
