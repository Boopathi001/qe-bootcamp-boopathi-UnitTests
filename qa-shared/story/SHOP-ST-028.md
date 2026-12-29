# SHOP-ST-028: Catalog Pagination / Infinite Scroll

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to page through a large catalog, so that performance stays good as it grows.

## Current Behaviour
`GET /api/products` returns the whole list as an array.

## Scope
**In:** `page` and `pageSize`, total count, numbered pagination (proposed over infinite scroll, easier to test and link).
**Out:** cursor paging, virtualised lists.

## Business Rules
- **BR1:** Default page size 24 (proposed), maximum 100 (proposed).
- **BR2:** Changing category returns to page 1.
- **BR3:** Controls are hidden when everything fits on one page.
- **BR4 (proposed):** Non-positive or non-integer values return 400; a page past the end returns an empty list.

## API Contract (proposed)
`GET /api/products?page=&pageSize=&category=` keeps the array body and adds an `X-Total-Count` header, so existing clients and tests don't break.

## UI Elements (proposed test IDs)
`pagination`, `page-prev`, `page-next`, `page-{n}`

## Acceptance Criteria
- **AC1:** With more than one page, only `pageSize` products show, with a control to see more.
- **AC2:** Changing category on page 2 or later returns to page 1.
- **AC3:** With the 8 seed products no controls appear.
- **AC4 (proposed):** `?page=2` in the URL loads page 2.
- **AC5 (proposed):** `pageSize=3` returns 3 products and a total of 8.

## Layers Touched
Frontend: Home, `getProducts`. Backend: `routes/products.js`.

## Dependencies
Coordinate with ST-013 and ST-021; filter and sort before paginating. The Home hero count uses the list length and should use the total instead.

## Open Questions
- Is a response-body change preferred over the header?
