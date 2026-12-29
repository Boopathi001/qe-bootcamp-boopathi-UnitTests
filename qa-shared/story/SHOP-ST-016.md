# SHOP-ST-016: Payment Gateway Integration (Sandbox)

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Backlog

**User Story:** As a shopper, I want my payment processed by a sandboxed provider, so that checkout behaves like real e-commerce.

## Current Behaviour
The card number is checked only in the browser (12-19 digits) and never sent. No money moves.

## Scope
**In:** provider hosted fields or tokenisation (proposed: Stripe test mode), server-side authorise and capture, order creation gated on success.
**Out:** live keys, saved cards, refunds (ST-032).

## Business Rules
- **BR1:** Raw card data never reaches ShopNest servers or logs.
- **BR2:** An order is created and the cart cleared only after successful payment.
- **BR3:** The server computes the amount; the client's figure is never trusted.
- **BR4 (proposed):** An idempotency key prevents double charges.
- **BR5 (proposed):** A zero total (e.g. gift card) skips the provider.

## API Contract (proposed)
`POST /api/cart/:sessionId/checkout` adds `paymentToken`; declines return `402 { error }`, provider outages `502`.

## UI Elements (proposed test IDs)
`payment-element`, `checkout-error`, `place-order` (disabled while processing)

## Acceptance Criteria
- **AC1:** A test success card creates the order as today.
- **AC2:** A test decline card shows a specific error, creates no order and keeps the cart.
- **AC3:** No card number appears in ShopNest requests or logs.
- **AC4 (proposed):** Insufficient funds shows its own message.
- **AC5 (proposed):** A provider timeout creates no order and allows retry.
- **AC6 (proposed):** Double-clicking Place Order charges once.

## Layers Touched
Frontend: Checkout (replaces card, month and year inputs). Backend: provider integration.

## Dependencies
Order of totals with ST-023, ST-029, ST-030, ST-031 and ST-040. Existing checkout tests using `checkout-card` will change.

## Open Questions
- Provider choice and how sandbox keys are stored.
- Is a mock provider needed for CI?
