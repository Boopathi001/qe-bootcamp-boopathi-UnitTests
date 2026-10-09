# SHOP-ST-013: Product Search

**User Story:** As a shopper, I want to search for products by keyword, so that I can find something specific without browsing categories.

**Status:** Backlog

## Details

A search input in the nav bar submits a query that filters products by case-insensitive substring match against name and/or description.

`GET /api/products` gains an optional `?q=` parameter; the server filters the product list by the query before returning results, consistent with how category filtering already works.

Search composes with the existing category filter (both can be active at once) and syncs to the URL (`?q=iphone`), consistent with the existing category-filter URL pattern.

An empty result set shows "No products match your search" rather than a blank grid.

## Layers Touched

Frontend (search box, results state, URL sync) + Backend (`GET /api/products?q=`, substring match against name/description).

## Acceptance Criteria

- **AC1:** Searching "iphone" shows only "iPhone 15" in the product grid.
- **AC2:** Searching a term with no matches shows "No products match your search", not an empty/blank grid.
- **AC3:** Combining a search term with a category filter (e.g. "pro" + Laptops) returns only laptop products matching the term.
- **AC4:** Clearing the search box restores the full (or category-filtered) product list.
