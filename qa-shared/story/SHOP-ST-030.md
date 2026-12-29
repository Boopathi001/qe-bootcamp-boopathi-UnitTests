# SHOP-ST-030: Multiple Shipping Options

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Backlog

**User Story:** As a shopper, I want to choose a shipping speed, so that I can trade cost against delivery time.

## Current Behaviour
No shipping cost or method.

## Scope
**In:** required method selector, cost and delivery estimate, itemised confirmation.
**Out:** carrier integration, rates by weight or region, tracking.

## Business Rules
- **BR1:** A method is required, with no default (proposed).
- **BR2:** Shipping is added after discounts on the subtotal.
- **BR3 (proposed):** Standard $0, 5-7 business days; Express $15, 1-2 business days.
- **BR4:** The server owns the price table.

## API Contract (proposed)
Checkout accepts `shippingMethod` (`standard` or `express`) and returns `shippingMethod`, `shippingCost`. A missing or unknown value returns 400.

## UI Elements (proposed test IDs)
`shipping-standard`, `shipping-express`, `order-subtotal`, `order-shipping`, `order-total`

## Acceptance Criteria
- **AC1:** Switching method changes the displayed and charged total.
- **AC2:** Confirmation lists subtotal, discount, shipping and total separately.
- **AC3:** Place Order without a method shows the required-field error.
- **AC4 (proposed):** An API request with an unknown method returns 400 and creates no order.
- **AC5 (proposed):** Order detail shows the same shipping line.

## Layers Touched
Frontend: Checkout, confirmation, order detail. Backend: rate table, checkout, order record.

## Dependencies
AC1 needs the checkout page to show a total before submitting, which it doesn't today. Making the method required breaks existing checkout API calls and tests.

## Open Questions
- Should shipping be taxed (ST-031)?
