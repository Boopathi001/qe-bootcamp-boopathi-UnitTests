# SHOP-ST-026: Recently Viewed Products

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to see products I recently looked at, so that I can return to them.

## Current Behaviour
Views are not tracked.

## Scope
**In:** `localStorage` list, "Recently viewed" rail on Home and Product Detail (proposed: both).
**Out:** backend changes, cross-device sync.

## Business Rules
- **BR1:** Most recent first, no duplicates, at most 8.
- **BR2 (proposed):** Only successfully loaded products are recorded.
- **BR3 (proposed):** The detail-page rail excludes the current product; an empty rail is hidden.
- **BR4 (proposed):** Unreadable stored data is treated as an empty list.

## UI Elements (proposed test IDs)
`recently-viewed`, `recently-viewed-item-{id}`

## Acceptance Criteria
- **AC1:** After viewing 1, 2, 3, the Home rail reads 3, 2, 1.
- **AC2:** Viewing 1 again moves it to the front without duplicating it.
- **AC3:** Beyond the cap the oldest entry drops off. With only 8 seed products, test with a lower configured cap.
- **AC4:** Clearing local storage empties the list.
- **AC5 (proposed):** Visiting `/product/999` records nothing.

## Layers Touched
Frontend only: Home, Product Detail, a small storage utility.

## Dependencies
None.
