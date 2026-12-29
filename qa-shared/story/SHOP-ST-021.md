# SHOP-ST-021: Sorting & Price Filtering

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As a shopper, I want to sort and filter products by price, so that I can find items within my budget.

## Current Behaviour
`GET /api/products` accepts only `category`. Home keeps the category in the URL.

## Scope
**In:** sort control, min and max price inputs, URL sync.
**Out:** sorting by rating, filtering by rating, sliders.

## Business Rules
- **BR1:** Sort, price range and category apply together, on the server.
- **BR2 (proposed):** Sort values are `price_asc`, `price_desc`, `name_asc`; default is catalog order.
- **BR3 (proposed):** Price bounds are inclusive; either may be omitted.
- **BR4 (proposed):** A negative or non-numeric bound, or `minPrice` above `maxPrice`, returns 400.

## API Contract
`GET /api/products?category=&sort=&minPrice=&maxPrice=` returns `200 [Product]` or `400 { error }`.

## UI Elements (proposed test IDs)
`sort-select`, `price-min`, `price-max`, `price-apply`, `price-error`, `no-results`

## Acceptance Criteria
- **AC1:** "Price: Low to High" orders the grid from cheapest to most expensive.
- **AC2:** A range of $300 to $900 shows only products in that range (Apple Monitor, Dell UltraSharp, Galaxy S24, Dell Inspiron).
- **AC3:** Category, range and sort apply together correctly.
- **AC4:** Opening a URL with these parameters pre-applies them and fills the controls.
- **AC5 (proposed):** A range matching nothing shows "No products match your filters".
- **AC6 (proposed):** An invalid range shows an inline error and keeps the previous results.

## Layers Touched
Frontend: Home controls and URL sync. Backend: query handling in `routes/products.js`.

## Dependencies
Coordinate query handling with ST-013 (search) and ST-028 (pagination). The category buttons currently replace all query parameters and must be changed to keep the others.
