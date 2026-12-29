# SHOP-ST-020: Account/Cart Linking on Login

**Epic:** SHOP-EP-004 Cart & Wishlist
**Status:** Backlog

**User Story:** As a shopper who added items before logging in, I want them still in my cart after login, so that I don't lose my selections.

## Current Behaviour
Carts are keyed only by the browser's `sessionId`; login and logout don't change them. Two users on one browser share a cart.

## Scope
**In:** account-owned cart; merge of guest and account carts at login.
**Out:** wishlist merge, persistence across server restarts.

## Business Rules
- **BR1:** Merging keeps every item from both carts and sums quantities of the same product.
- **BR2 (proposed):** The merge runs once per login and is safe to retry without doubling quantities.
- **BR3 (proposed):** After logout the browser shows an empty guest cart; the account keeps its cart.

## API Contract (proposed)
`POST /api/cart/:sessionId/merge` with the bearer token returns `200 { items, total }`, or `401` without a valid token.

## Acceptance Criteria
- **AC1:** Given a guest cart with items, when I log in, then those items are still in my cart.
- **AC2:** Given my account cart has items from another device, when I log in with a guest cart, then both are merged and shared quantities are summed.
- **AC3:** No item is lost during a merge.
- **AC4 (proposed):** Repeating the merge request does not change quantities again.
- **AC5 (proposed):** The nav badge shows the merged total right after login.

## Layers Touched
Frontend: Login triggers the merge and refreshes the badge. Backend: per-user cart store, merge logic.

## Dependencies
The PRD says to schedule this with whatever first makes cart identity diverge. Order history (ST-012) is now built and links orders to users, but carts are still session-only.

## Open Questions
- Should carts become account-owned at all (BR3 changes today's behaviour)?
