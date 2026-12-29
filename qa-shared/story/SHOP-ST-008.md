# SHOP-ST-008: Checkout & Order Placement

**Epic:** SHOP-EP-005 Checkout, Payments & Promotions
**Status:** Implemented

**User Story:** As a shopper, I want to enter shipping and payment details and place an order, so that I can complete my purchase.

## Business Rules (as built)
- **BR1:** Name, country, city, card number, expiry month and year are required; coupon is optional.
- **BR2:** The card number, spaces removed, must be 12-19 digits. Expiry values are not validated.
- **BR3:** Only the coupon is sent to the server.
- **BR4:** A successful order empties the cart.
- **BR5:** Orders of logged-in users are saved to order history; guest orders are not.

## API Contract
`POST /api/cart/:sessionId/checkout` `{ coupon }` returns `200 { orderId, subtotal, discount, total, coupon }`, `400 Cart is empty`, or `400 Invalid coupon code`.

## UI Elements
`checkout-page`, `guest-notice`, `checkout-name`, `checkout-country`, `checkout-city`, `checkout-card`, `checkout-month`, `checkout-year`, `coupon-input`, `place-order`, `checkout-error`, `order-confirmation`, `order-id`, `order-discount`, `order-total`, `view-order-link`

## Acceptance Criteria
- **AC1:** A missing required field shows "Please fill in all required fields" with no API call.
- **AC2:** An 11-digit card number shows "Card number must be 12-19 digits".
- **AC3:** A valid order without a coupon charges the full subtotal, clears the cart and resets the badge.
- **AC4:** An invalid coupon shows "Invalid coupon code" and leaves the cart untouched.
- **AC5:** A guest sees the notice to log in to save order history.
- **AC6:** A logged-in user's confirmation links to the order.

## Layers Touched
Frontend: `pages/Checkout.jsx`. Backend: `routes/cart.js`, `utils/orders.js`.

## Known Limitations
`/checkout` can be opened with an empty cart. No real payment (SHOP-ST-016).
