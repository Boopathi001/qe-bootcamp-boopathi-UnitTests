# SHOP-ST-007: Shopping Cart Management

**Epic:** SHOP-EP-004 Cart & Wishlist
**Status:** Implemented

**User Story:** As a shopper, I want to add, view and remove cart items, so that I control what I'm about to buy.

## Business Rules (as built)
- **BR1:** The cart belongs to the browser's `sessionId`, whether or not the user is logged in.
- **BR2:** Adding a product already in the cart increases its quantity.
- **BR3:** Remove deletes the whole line.
- **BR4:** Totals are calculated on the server.
- **BR5:** The nav badge shows total quantity, not number of lines.

## API Contract
`GET /api/cart/:sessionId`, `POST .../add { productId, quantity }`, `.../remove { productId }`, `.../update { productId, quantity }` (not used by the UI). All return `{ items, total }`; add returns `400` for an unknown product or a quantity of 0 or less.

## UI Elements
`cart-page`, `cart-empty`, `cart-items`, `cart-item-{id}`, `cart-remove-{id}`, `cart-total`, `cart-checkout`, `nav-cart`, `cart-count`

## Acceptance Criteria
- **AC1:** Adding a product twice gives one line with quantity 2.
- **AC2:** Remove deletes the line whatever its quantity.
- **AC3:** The nav badge updates immediately after add and remove.
- **AC4:** Checkout is disabled when the cart is empty.
- **AC5:** An empty cart shows "Cart is empty".

## Layers Touched
Frontend: `pages/Cart.jsx`, nav badge, cart events. Backend: `routes/cart.js`, `utils/cart.js`.

## Known Limitations
Carts are lost on restart. Quantity editing is SHOP-ST-011.
