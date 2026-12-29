# SHOP-ST-024: Product Variants (Size / Color / Configuration)

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to select a specific variant of a product, so that I buy the exact configuration I want.

## Current Behaviour
One price per product. Cart lines are keyed by `productId` only.

## Scope
**In:** variant attributes (e.g. Storage, Color), per-combination price, selectors on Product Detail, variant-aware cart and orders.
**Out:** per-variant images, per-variant stock (with ST-022 later), admin editing of variants.

## Business Rules
- **BR1:** A product with variants cannot be added without a full selection.
- **BR2:** Each variant combination is a separate cart line.
- **BR3:** Products without variants behave as today.
- **BR4 (proposed):** The server computes the price from the variant and rejects unknown combinations with 400.
- **BR5 (proposed):** Grid cards of variant products link to the detail page instead of adding directly.

## API Contract (proposed)
Product gains `variants: [{ id, attributes, price }]`. `/add`, `/remove` and `/update` accept `variantId`; cart items return `variantId` and `variantLabel`.

## UI Elements (proposed test IDs)
`variant-select-{attribute}`, `variant-price`

## Acceptance Criteria
- **AC1:** A variant product shows selectors and Add to cart is disabled until a choice is made.
- **AC2:** Changing the variant updates the price before adding.
- **AC3:** "iPhone 15, 128GB" and "iPhone 15, 256GB" make two cart lines.
- **AC4:** A product without variants shows no selector and adds as today.
- **AC5 (proposed):** An API add with a missing or unknown `variantId` for a variant product returns 400.
- **AC6 (proposed):** Removing or updating one variant line leaves the others unchanged.
- **AC7 (proposed):** Order history shows the variant label.

## Layers Touched
Frontend: Product Detail, Home cards, Cart, Order Detail. Backend: product data, cart utils and routes, order snapshot.

## Dependencies
Changes cart line identity, which affects ST-011, ST-020 and ST-022.

## Open Questions
- Which seed products get variants, at what prices?
