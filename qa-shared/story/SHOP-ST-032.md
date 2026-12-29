# SHOP-ST-032: Order Cancellation, Returns & Refunds

**Epic:** SHOP-EP-006 Order Management & Fulfillment
**Status:** Backlog

**User Story:** As a customer, I want to cancel an order or request a return, so that I can get a refund when something is wrong.

## Current Behaviour
Orders of logged-in users are stored and viewable; they have no status.

## Scope
**In:** order status, cancel and return actions on order detail, mocked refund.
**Out:** partial cancellation or returns, return approval, shipping labels, guest orders.

## Business Rules
- **BR1 (proposed):** Cancel is allowed within 24 hours of `placedAt`.
- **BR2 (proposed):** After that, a return may be requested up to 30 days after `placedAt`, since there is no delivery date.
- **BR3:** Status moves from `Placed` to `Cancelled` or `Return Requested`, once.
- **BR4:** A mocked refund of the order total is recorded.
- **BR5:** Only the owner may act.

## API Contract
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/orders/:orderId/cancel` | `200` order | `401`, `404`, `409` outside window or wrong status |
| POST | `/api/orders/:orderId/return` | `200` order | `401`, `404`, `409` |

## UI Elements (proposed test IDs)
`order-status`, `order-cancel`, `order-return`, `order-refund-message`

## Acceptance Criteria
- **AC1:** Cancelling in the window sets "Cancelled" and shows a refund confirmation.
- **AC2:** Outside the window "Request return" appears instead of "Cancel order".
- **AC3:** If ST-022 exists, stock is restored; otherwise unchanged.
- **AC4 (proposed):** A second cancel returns 409 and refunds nothing.
- **AC5 (proposed):** Another user's order returns 404.
- **AC6 (proposed):** After 30 days neither action is offered.

## Layers Touched
Frontend: order detail and list status. Backend: status, routes, refund record.

## Dependencies
ST-012 (built). Affects ST-029 and ST-040.

## Open Questions
- Real windows; when does stock return for a return request?
- How will tests age an order?
