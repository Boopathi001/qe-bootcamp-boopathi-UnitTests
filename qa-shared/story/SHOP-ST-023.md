# SHOP-ST-023: Multi-Coupon Rules Engine

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Backlog

**User Story:** As a product owner, I want coupons with expiry, minimums and usage limits, so that promotions run safely without code changes.

## Current Behaviour
`applyDiscount` uses a fixed map: `SAVE10` 10%, `SAVE20` 20%. Codes are trimmed and case-insensitive.

## Scope
**In:** coupon records `{ code, discountRate, expiresAt, minOrderValue, maxUsesPerUser, category }`, per-user usage tracking.
**Out:** stacking several coupons, admin UI (proposed).

## Business Rules
- **BR1:** `SAVE10` and `SAVE20` stay unrestricted.
- **BR2:** Each rejection has its own message.
- **BR3 (proposed):** Checks run in order: exists, expired, category, minimum, usage.
- **BR4 (proposed):** A category coupon needs at least one item of that category and discounts only those items.
- **BR5 (proposed):** Usage is recorded only for completed orders; usage-limited codes require login.

## Error Messages (400)
`Invalid coupon code`, `This coupon has expired`, `Order must be at least $X to use this code`, `You've already used this coupon`, and (proposed) `This coupon doesn't apply to items in your cart`, `Log in to use this coupon`.

## Acceptance Criteria
- **AC1:** `SAVE10` on $799 gives $719.10, as today.
- **AC2:** Below the minimum, the minimum-value message shows.
- **AC3:** An expired code shows the expiry message, not "Invalid coupon code".
- **AC4:** Use N+1 of a capped code shows the already-used message.
- **AC5 (proposed):** A subtotal exactly at the minimum is accepted.
- **AC6 (proposed):** A rejected coupon places no order and keeps the cart.
- **AC7 (proposed):** A failed checkout does not count as a use.

## Layers Touched
Backend: coupon store, rules engine, usage tracking. Frontend: none expected; `checkout-error` shows server messages.

## Open Questions
- How are test coupons seeded, and does "category restricted" discount the whole order instead (BR4)?
