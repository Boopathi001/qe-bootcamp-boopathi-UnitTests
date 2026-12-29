# SHOP-ST-004: Product Detail View

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Implemented

**User Story:** As a shopper, I want to see the full details of a product, so that I can decide whether to buy it.

## Behaviour (as built)
`/product/:id` shows image, name, description, rating, price, Add to cart, a back link and the reviews section (SHOP-ST-014).

## API Contract
`GET /api/products/:id` returns `200 Product`, or `404 { error: "Product not found" }`.

## UI Elements
`product-detail-page`, `pdp-add-to-cart`, `pdp-rating`

## Acceptance Criteria
- **AC1:** `/product/1` shows "Samsung Galaxy S24", its description and "$799".
- **AC2:** `/product/999` shows no product content and no error message.
- **AC3:** Add to cart adds exactly one unit and shows the toast and fly-to-cart animation.
- **AC4:** "Back to products" returns to `/`.

## Layers Touched
Frontend: `pages/ProductDetail.jsx`. Backend: `routes/products.js`, `POST /api/cart/:sessionId/add`.

## Known Limitations
For an unknown ID the page stays on "Loading..." indefinitely. The PRD says it renders nothing; confirm which is intended.
