# SHOP-ST-012: Order History

**User Story:** As a registered shopper, I want to see my past orders, so that I can review what I bought and when.

**Status:** Backlog

## Details

Requires checkout to persist completed orders against a user account. Today `POST /api/cart/:sessionId/checkout` returns the order once and discards it. This story extends it to store `{ orderId, userId, items, subtotal, discount, total, coupon, placedAt }` server-side.

A new `/orders` page, reachable only when logged in, lists past orders newest-first with order ID, date, item count, and total. Clicking one opens its full detail.

Guest checkouts (no logged-in user) are not retrievable in Order History. This is a hard dependency on being logged in at the time of checkout, and it should be communicated to guest users at checkout.

## Layers Touched

Frontend (`/orders` list + detail view) + Backend (new `GET /api/orders`, `GET /api/orders/:orderId` endpoints; orders persisted at checkout time, linked to `userId`).

## Acceptance Criteria

- **AC1:** After placing an order while logged in, that order appears at the top of `/orders` with the correct ID, date, and total.
- **AC2:** Opening an order from the list shows all its line items and matches the total on its original Order Confirmation screen.
- **AC3:** A guest checkout (not logged in) does not appear in any user's Order History.
- **AC4:** `/orders` for a user with no past orders shows an empty state, not an error.
