# SHOP-ST-019: Order Confirmation Notification Hook

**Epic:** SHOP-EP-006 Order Management & Fulfillment
**Status:** Backlog

**User Story:** As a shopper, I want confirmation that my order was received, so that I'm reassured beyond the confirmation page.

## Current Behaviour
Checkout returns the order and shows it on screen; no event is recorded.

## Scope
**In:** mocked notification log, test endpoint, on-page acknowledgement.
**Out:** real email or SMS, templates.

## Business Rules
- **BR1:** Exactly one event per successful order, emitted by the server.
- **BR2:** Failed checkouts emit nothing.
- **BR3 (proposed):** Guest orders also emit an event.
- **BR4 (proposed):** An event is `{ orderId, userId, total, sentAt }`; no card or address data.

## API Contract (proposed)
`GET /api/notifications?orderId=` returns `200 { notifications }`, for test use; disabled in production.

## UI Elements (proposed test IDs)
`notification-sent`

## Acceptance Criteria
- **AC1:** A completed order logs exactly one event, visible through the hook.
- **AC2:** Refreshing after confirmation logs no second event.
- **AC3:** A failed checkout, such as an invalid coupon, logs none.
- **AC4:** The confirmation shows "A confirmation has been sent".
- **AC5 (proposed):** An empty-cart checkout logs none.

## Layers Touched
Frontend: confirmation text. Backend: event store, emit in checkout, read endpoint.

## Notes
The confirmation lives in component state, so a refresh shows an empty checkout form rather than the confirmation.

## Open Questions
- Who may read the hook, given it exposes all orders?
