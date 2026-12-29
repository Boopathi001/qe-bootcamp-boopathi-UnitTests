# SHOP-ST-027: Related / Recommended Products

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to see related products on a detail page, so that I can discover other relevant items.

## Current Behaviour
Product Detail shows one product and its reviews.

## Scope
**In:** "You may also like" rail from the same category.
**Out:** personalised or behaviour-based recommendations.

## Business Rules
- **BR1:** Same category only, current product excluded.
- **BR2 (proposed):** At most 4 items, in catalog order.
- **BR3 (proposed):** With no alternatives, or if the lookup fails, the rail is hidden and the page still works.

## API Contract
Reuse `GET /api/products?category=` (proposed choice; no backend change).

## UI Elements (proposed test IDs)
`related-products`, `related-item-{id}`

## Acceptance Criteria
- **AC1:** A phone's page shows only other phones.
- **AC2:** The current product is never in its own rail.
- **AC3:** With fewer alternatives than the target, only those are shown, with no placeholders (seed data gives 2 for phones and laptops, 1 for monitors).
- **AC4 (proposed):** Clicking a related item loads its detail page, including its own reviews and rail.

## Layers Touched
Frontend: Product Detail.

## Dependencies
None.

## Notes
Product Detail keeps the old product in state while a new ID loads; check AC4 for a brief flash of stale content.
