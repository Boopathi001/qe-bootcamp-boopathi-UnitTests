# SHOP-ST-011: Cart Quantity Adjustment in UI

**Epic:** SHOP-EP-004 Cart & Wishlist
**Status:** Backlog

**User Story:** As a shopper, I want to change an item's quantity in my cart, so that I don't have to remove and re-add it.

## Current Behaviour
`POST /api/cart/:sessionId/update` exists but nothing in the client calls it. Each cart line has only a Remove button.

## Scope
**In:** `-` / `+` stepper per line; live line total, cart total and nav badge; quantity validation on the server (proposed).
**Out:** stock limits (ST-022), free-text quantity entry (proposed exclusion).

## Business Rules
- **BR1:** A quantity of 0 or below removes the line.
- **BR2 (proposed):** Quantity must be a whole number; otherwise return 400 `Quantity must be a whole number`.
- **BR3 (proposed):** The stepper is disabled while its request is in flight.

## API Contract
`POST /api/cart/:sessionId/update` with `{ productId, quantity }` returns `200 { items, total }`.

## UI Elements (proposed test IDs)
`cart-qty-{id}`, `cart-qty-increase-{id}`, `cart-qty-decrease-{id}`

## Acceptance Criteria
- **AC1:** Given a line with quantity 1, when I press `+`, then quantity is 2 and line and cart totals update without a reload.
- **AC2:** Given quantity 1, when I press `-`, then the line is removed, as with Remove.
- **AC3:** The nav badge shows the new total quantity after any change.
- **AC4 (proposed):** An update with a missing, non-numeric or fractional quantity returns 400 and leaves the cart unchanged.
- **AC5 (proposed):** Removing the last line this way shows "Cart is empty" and disables Checkout.

## Layers Touched
Frontend: Cart page, new `updateCart` client function, `notifyCartChanged` with a sequence number. Backend: only the validation in BR2.

## Dependencies
None.

## Notes
The PRD says no backend change is needed, but `updateQuantity` currently stores whatever it receives: a request without `quantity` sets the line's quantity to `undefined`. BR2 closes that. `productId` must be sent as a number, because the match is strict.
