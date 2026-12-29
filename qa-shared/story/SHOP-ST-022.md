# SHOP-ST-022: Inventory / Stock Limits

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to see when a product is out of stock, so that I don't try to buy something unavailable.

## Current Behaviour
Products have no stock field; any quantity can be added and ordered.

## Scope
**In:** `stock` per product, out-of-stock and low-stock labels, limits on add, update and checkout, decrement on order.
**Out:** reserving stock for items in carts, restock notifications, admin stock editing.

## Business Rules
- **BR1:** `stock <= 0` shows "Out of stock" and disables Add to cart.
- **BR2:** Stock from 1 to 4 shows "Only N left" (threshold 5).
- **BR3:** Cart quantity plus the new quantity may not exceed stock.
- **BR4:** Stock decreases when the order is created, in the same synchronous step.
- **BR5 (proposed):** Checkout rechecks all lines; if any exceeds stock, return 400 naming the product, create no order and keep the cart.

## API Contract
Product gains `stock`. `/add`, `/update` and `/checkout` return `400 { error: "Only N left in stock" }` (proposed wording).

## UI Elements (proposed test IDs)
`stock-status-{id}`, `pdp-stock-status`

## Acceptance Criteria
- **AC1:** A product with stock 0 shows "Out of stock" with a disabled button on grid and detail page.
- **AC2:** Adding more than available is rejected with a clear error.
- **AC3:** Completing an order reduces stock by the quantity bought.
- **AC4:** A product with 3 left shows "Only 3 left".
- **AC5 (proposed):** If another session buys the last units first, checkout fails with the error from BR5.

## Layers Touched
Frontend: Home, Product Detail, Cart error display. Backend: product data, cart utils, checkout route.

## Dependencies
Relates to ST-011 (quantity update), ST-032 (restock on cancellation).

## Open Questions
- Seed stock values per product, and how tests reset them.
