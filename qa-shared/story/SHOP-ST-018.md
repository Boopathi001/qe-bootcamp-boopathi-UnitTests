# SHOP-ST-018: Saved Shipping Addresses

**Epic:** SHOP-EP-003 Account, Identity & Security
**Status:** Backlog

**User Story:** As a registered shopper, I want to save shipping addresses, so that I don't retype them at checkout.

## Current Behaviour
Name, country and city are typed each time and are not sent to the server; orders store no shipping details.

## Scope
**In:** account address book, "Save this address" at checkout, address picker.
**Out:** street and postcode fields (checkout doesn't have them), editing an address (proposed), address validation.

## Business Rules
- **BR1:** An address is a label, full name, country and city; all required.
- **BR2:** Users see and delete only their own addresses.
- **BR3:** Orders keep a snapshot of the shipping details, not a reference.
- **BR4 (proposed):** At most 10 addresses; labels unique per user.

## API Contract
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/users/:id/addresses` | `200 { addresses }` | `401`, `403` |
| POST | `/api/users/:id/addresses` | `201 address` | `400`, `401`, `403` |
| DELETE | `/api/users/:id/addresses/:addressId` | `204` (proposed) | `401`, `403`, `404` |

## UI Elements (proposed test IDs)
`addresses-page`, `address-item-{id}`, `address-delete-{id}`, `checkout-address-select`, `checkout-save-address`, `checkout-address-label`

## Acceptance Criteria
- **AC1:** An address saved at checkout is selectable next time.
- **AC2:** Selecting it pre-fills name, country and city, which stay editable.
- **AC3:** Deleting it does not change past orders.
- **AC4:** Guests see no picker and type details as today.
- **AC5 (proposed):** Requesting another user's addresses returns 403.

## Layers Touched
Frontend: account page, Checkout. Backend: address store and routes, checkout accepting and storing shipping details.

## Dependencies
AC3 needs shipping details added to the order record; order history (ST-012) exists but does not store them.
