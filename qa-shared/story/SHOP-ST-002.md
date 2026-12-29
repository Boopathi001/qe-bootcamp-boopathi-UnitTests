# SHOP-ST-002: Wishlist (Save Products for Later)

**Epic:** SHOP-EP-004 Cart & Wishlist
**Status:** Backlog. The PRD reports work on a `feature/wishlist` branch (commit `69655d3`); no wishlist code is in the current checkout.

**User Story:** As a shopper, I want to save products to a wishlist and move them to my cart later, so that I don't lose track of items I'm not ready to buy.

## Current Behaviour
No wishlist route, API, page or nav entry exists. The cart (anonymous `sessionId`, in-memory per session) is the pattern to mirror.

## Scope
**In:** heart toggle on Home cards; labelled button on Product Detail; `/wishlist` page with remove and move-to-cart; empty state; nav and footer links.
**Out:** cross-device or account-linked persistence, sharing, notes, quantities, sorting and filtering.

## Business Rules
- **BR1:** Adding a product already saved creates no duplicate.
- **BR2:** Adding an unknown `productId` returns 400 `Product not found`; the list is unchanged.
- **BR3:** Removing a product that isn't saved returns 200 with the current list.
- **BR4:** Each `sessionId` has its own wishlist.
- **BR5:** "Move to cart" adds quantity 1 to the cart and removes the item from the wishlist, as one action for the user.
- **BR6 (proposed):** If the add-to-cart call fails, the item stays in the wishlist.

## API Contract
| Method | Path | Body | Success | Error |
|---|---|---|---|---|
| GET | `/api/wishlist/:sessionId` | none | `200 { items: Product[] }` | none |
| POST | `/api/wishlist/:sessionId/add` | `{ productId }` | `200 { items }` | `400 { error: "Product not found" }` |
| POST | `/api/wishlist/:sessionId/remove` | `{ productId }` | `200 { items }` | none |

## UI Elements (proposed test IDs)
`wishlist-toggle-{id}`, `pdp-wishlist-toggle`, `nav-wishlist`, `footer-wishlist`, `wishlist-page`, `wishlist-empty`, `wishlist-item-{id}`, `wishlist-remove-{id}`, `wishlist-move-{id}`

## Acceptance Criteria
- **AC1:** Given the Home page, when I click the heart on a card, then the product is saved, the icon fills and the toast "Added to wishlist!" appears.
- **AC2:** Given a filled heart, when I click it, then the product is removed and the icon returns to outline.
- **AC3:** Given a Product Detail page, when I click "Add to wishlist", then the label becomes "Remove from wishlist"; clicking again reverses both.
- **AC4:** Given saved products, when I open `/wishlist`, then each shows image, name and price.
- **AC5:** Given an empty wishlist, then "Your wishlist is empty" shows and no list is rendered.
- **AC6:** Given a saved product, when I click "Move to cart", then it is in the cart (qty 1), gone from the wishlist and the cart badge updates.
- **AC7:** Given a saved product, when I click "Remove", then it disappears and the cart is unaffected.
- **AC8:** Adding the same product twice through the API leaves exactly one entry.
- **AC9:** Adding a non-existent product returns 400 and leaves the list unchanged.
- **AC10:** Removing a non-member returns 200 and the unchanged list.
- **AC11:** Two sessions with different items each see only their own.

## Layers Touched
Backend: `utils/wishlist.js`, `routes/wishlist.js`. Frontend: `pages/Wishlist.jsx`, Home, ProductDetail, App nav, Footer, `api/client.js`.

## Definition of Done
Merged after review; unit tests for the utils; API tests for all three endpoints including BR1-BR4; manual UI pass.

## Open Questions
- Is the `feature/wishlist` branch still available to reuse?
