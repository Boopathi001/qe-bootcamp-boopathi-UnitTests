# SHOP-ST-003: Product Catalog Browsing

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Implemented

**User Story:** As a shopper, I want to view all products and filter by category, so that I can find items I'm interested in.

## Behaviour (as built)
Home loads `GET /api/products` and shows 8 seed products: 3 phones, 3 laptops, 2 monitors. Category buttons call `?category=` and set the same value in the page URL. Each card shows image, name, rating, price and Add to cart. The footer links to each category.

## API Contract
`GET /api/products?category=` returns `200 [Product]` with `averageRating` and `reviewCount`. An unknown category returns an empty array.

## UI Elements
`home-page`, `product-grid`, `filter-all`, `filter-phones`, `filter-laptops`, `filter-monitors`, `product-{id}`, `add-to-cart-{id}`, `rating-{id}`

## Acceptance Criteria
- **AC1:** `/` with no query shows all 8 products.
- **AC2:** A category filter shows only that category and highlights the active button.
- **AC3:** `/?category=laptops` pre-selects Laptops and shows 3 laptops.
- **AC4:** Clicking a product image or name opens `/product/{id}`.
- **AC5:** Add to cart on a card adds one unit, shows "Product added to cart!" and updates the nav count.

## Layers Touched
Frontend: `pages/Home.jsx`. Backend: `routes/products.js`.

## Known Limitations
A failed product load shows an empty grid with no message. The category is read from the URL only when Home first mounts, so a footer category link clicked while already on Home may not re-filter; verify.
