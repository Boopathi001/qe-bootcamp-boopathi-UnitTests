# SHOP-ST-040: Loyalty Points / Rewards Program

**Epic:** SHOP-EP-007 Customer Engagement & Retention
**Status:** Backlog

**User Story:** As a shopper, I want to earn and redeem points, so that repeat business is rewarded.

## Current Behaviour
No points or account page.

## Scope
**In:** earning, per-user ledger, balance and history page, redemption at checkout.
**Out:** tiers, expiry, transfers.

## Business Rules
- **BR1:** 1 point per $1 of the final paid total, rounded down (proposed rounding).
- **BR2:** 100 points = $1.
- **BR3:** The balance never goes negative.
- **BR4:** Guests neither earn nor redeem.
- **BR5 (proposed):** Redeem in multiples of 100, after coupon, never above the amount due.
- **BR6 (proposed):** Cancelled orders reverse their points.

## API Contract (proposed)
`GET /api/users/me/points` returns `{ balance, history }`; checkout accepts `redeemPoints` and returns `pointsEarned`, `pointsRedeemed`. Over-redemption returns 400.

## UI Elements (proposed test IDs)
`points-page`, `points-balance`, `points-history`, `redeem-points`, `points-guest-notice`, `order-points-earned`

## Acceptance Criteria
- **AC1:** A $100 order earns 100 points.
- **AC2:** Redeeming reduces the total and balance; it cannot go negative.
- **AC3:** Guests see "Log in to earn points" and earn nothing.
- **AC4 (proposed):** Redeeming more than the balance returns 400 and creates no order.
- **AC5 (proposed):** A failed checkout changes no points.

## Layers Touched
Frontend: points page, Checkout. Backend: ledger, earn and redeem at checkout.

## Dependencies
Order of totals with ST-029, ST-030, ST-031; reversal with ST-032.

## Open Questions
- Are points earned on shipping and tax?

## Notes
No seed product costs $100; test AC1 at the unit level or with seeded orders.
