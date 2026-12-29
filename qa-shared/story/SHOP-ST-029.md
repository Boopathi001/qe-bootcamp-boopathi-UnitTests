# SHOP-ST-029: Gift Cards & Store Credit

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Backlog

**User Story:** As a shopper, I want to redeem a gift card at checkout, so that I can pay partly or fully with it.

## Current Behaviour
Only percentage coupons.

## Scope
**In:** gift card code field, balance store, partial and full redemption.
**Out:** buying gift cards, per-account store credit ledger (proposed for later), balance lookup page.

## Business Rules
- **BR1:** Coupon applies first, then the gift card.
- **BR2:** The amount used is the lower of balance and amount due; totals never go below 0.
- **BR3:** The balance drops only when the order is created.
- **BR4:** Unknown or empty cards are rejected.
- **BR5 (proposed):** One card per order; codes are case-insensitive.

## API Contract (proposed)
Checkout accepts `giftCardCode` and returns `giftCardApplied` and `giftCardRemaining`. Errors: `400 Invalid gift card code`, `400 Gift card has no remaining balance`.

## UI Elements (proposed test IDs)
`giftcard-input`, `order-giftcard`

## Acceptance Criteria
- **AC1:** A balance above the total pays it in full and keeps the remainder.
- **AC2:** A smaller balance reduces the total by exactly that balance.
- **AC3:** An invalid code shows an error and changes nothing.
- **AC4:** A $0 card is rejected.
- **AC5 (proposed):** $799 with `SAVE10` and a $100 card leaves $619.10 due.
- **AC6 (proposed):** A failed checkout leaves the balance untouched.

## Layers Touched
Frontend: Checkout, confirmation, order detail. Backend: balance store, checkout calculation.

## Dependencies
ST-030, ST-031 set the rest of the order of totals; ST-016 charges any remainder; ST-032 refunds.

## Open Questions
- Can a gift card cover shipping and tax?
- Seed codes and balances for testing.
