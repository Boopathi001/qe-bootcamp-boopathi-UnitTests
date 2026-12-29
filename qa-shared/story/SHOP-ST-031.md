# SHOP-ST-031: Tax Calculation by Region

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Backlog

**User Story:** As a shopper, I want tax based on my shipping country, so that the total reflects applicable tax.

## Current Behaviour
No tax. The country is free text and is not sent to the server.

## Scope
**In:** country-to-rate table, tax line on confirmation and order detail.
**Out:** state or city tax, tax-inclusive pricing, tax services.

## Business Rules
- **BR1:** Tax is computed on the post-discount subtotal.
- **BR2:** Unlisted countries use a configurable default (0%) and don't block the order.
- **BR3 (proposed):** Country matching ignores case and surrounding spaces.
- **BR4 (proposed):** Round tax to 2 decimals.

## Rate Table (proposed, for testing only)
India 18%, United Kingdom 20%, Germany 19%, default 0%.

## API Contract (proposed)
Checkout accepts `country` and returns `taxRate`, `tax`.

## UI Elements (proposed test IDs)
`order-tax`

## Acceptance Criteria
- **AC1:** A listed country adds the correct tax.
- **AC2:** An unknown country applies the default and the order succeeds.
- **AC3:** Tax uses the discounted subtotal, never the original.
- **AC4 (proposed):** India with `SAVE10` on $799: tax $129.44, total $848.54.
- **AC5 (proposed):** "  india " is treated as India.

## Layers Touched
Frontend: Checkout request, confirmation, order detail. Backend: rate table, checkout, order record.

## Dependencies
ST-029, ST-030 for the order of totals.

## Open Questions
- Real rates and countries; should Country become a drop-down?
- Is tax applied before or after gift cards?
