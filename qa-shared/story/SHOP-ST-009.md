# SHOP-ST-009: Coupon / Discount Codes

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Implemented (part of SHOP-ST-008 checkout)

**User Story:** As a shopper, I want to apply a coupon at checkout, so that I get a discount.

## Business Rules (as built)
| Code | Discount |
|---|---|
| `SAVE10` | 10% off |
| `SAVE20` | 20% off |
| blank | none |
| anything else | rejected |

Codes are trimmed and case-insensitive. Totals are rounded to 2 decimals. One code per order, with no expiry, minimum or usage limit.

## API Contract
`coupon` in `POST /api/cart/:sessionId/checkout`; an unrecognised or non-string value returns `400 Invalid coupon code`.

## UI Elements
`coupon-input`, `checkout-error`, `order-discount`, `order-total`

## Acceptance Criteria
- **AC1:** `SAVE10` on $799 gives $719.10.
- **AC2:** `SAVE20` on $799 gives $639.20.
- **AC3:** `save10` behaves like `SAVE10`.
- **AC4:** `BADCODE` is rejected and no order is placed.
- **AC5:** A code with surrounding spaces is accepted.

## Layers Touched
Frontend: Checkout coupon field. Backend: `applyDiscount` in `utils/cart.js`.

## Known Limitations
Richer rules are SHOP-ST-023.
