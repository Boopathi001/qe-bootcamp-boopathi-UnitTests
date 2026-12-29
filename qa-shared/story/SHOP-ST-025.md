# SHOP-ST-025: Product Comparison Tool

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to compare products side by side, so that I can decide which to buy.

## Current Behaviour
No comparison feature. `GET /api/products` returns name, price, category, description, image, `averageRating` and `reviewCount`.

## Scope
**In:** Compare control on cards and detail page, comparison tray, `/compare` table.
**Out:** backend changes, account persistence, spec fields that don't exist.

## Business Rules
- **BR1:** At most 4 products.
- **BR2:** Selection lasts for the session only (proposed: `sessionStorage`) and is independent of cart and wishlist.
- **BR3 (proposed):** The control toggles; a product cannot be added twice.

## UI Elements (proposed test IDs)
`compare-toggle-{id}`, `pdp-compare-toggle`, `compare-tray`, `compare-open`, `compare-page`, `compare-column-{id}`, `compare-remove-{id}`, `compare-clear`, `compare-empty`, `compare-limit-message`

## Acceptance Criteria
- **AC1:** With 2 or more selected, `/compare` shows one column each with name, price, category and description.
- **AC2:** Selecting a 5th shows a message and adds nothing.
- **AC3:** Removing a product updates the table immediately.
- **AC4:** Clearing the tray shows the empty state.
- **AC5 (proposed):** With one product selected, the page asks the shopper to add another.
- **AC6 (proposed):** The selection survives a page reload in the same tab.

## Layers Touched
Frontend only.

## Dependencies
None.

## Open Questions
- Should rating be a comparison row, now that reviews exist?
