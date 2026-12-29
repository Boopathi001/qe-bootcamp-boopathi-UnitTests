# SHOP-ST-017: Admin / Catalog Management

**Epic:** SHOP-EP-002 Product Catalog & Discovery
**Status:** Backlog

**User Story:** As an admin, I want to create, edit and deactivate products, so that the catalog isn't limited to the seed list.

## Current Behaviour
Eight products are hard-coded in `server/data/products.js`. Users have no role.

## Scope
**In:** `/admin/products` list with Create, Edit and Deactivate; mutable in-memory store.
**Out:** database persistence, hard delete, image upload (image is a URL, proposed), bulk import.

## Business Rules
- **BR1:** Only admins may use admin UI or endpoints, enforced on the server.
- **BR2:** Deactivated products leave the public catalog but stay in existing orders.
- **BR3 (proposed):** Name is required, price is a number above 0 with at most 2 decimals, category is phones, laptops or monitors.
- **BR4 (proposed):** A deactivated product cannot be added to a cart, and its detail page returns not found.

## API Contract
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/products` | `201 Product` | `400`, `401`, `403` |
| PUT | `/api/products/:id` | `200 Product` | `400`, `401`, `403`, `404` |
| POST | `/api/products/:id/deactivate` | `200 Product` | `401`, `403`, `404` |

## UI Elements (proposed test IDs)
`admin-products-page`, `admin-create`, `admin-edit-{id}`, `admin-deactivate-{id}`, `admin-form-name`, `admin-form-price`, `admin-form-category`, `admin-form-description`, `admin-form-image`, `admin-form-submit`, `admin-form-error`

## Acceptance Criteria
- **AC1:** A product created in the admin form appears on `/` immediately.
- **AC2:** An edited price shows on the card and detail page immediately.
- **AC3:** A deactivated product leaves the grid but remains in orders that include it.
- **AC4:** A non-admin calling any admin endpoint gets 403.
- **AC5 (proposed):** Invalid input returns 400 with a field-specific message and saves nothing.
- **AC6 (proposed):** A logged-out request gets 401.

## Layers Touched
Frontend: admin list and form. Backend: write endpoints, mutable product store, role check.

## Dependencies
ST-038 (RBAC). An interim single-admin check is allowed if clearly marked temporary.

## Open Questions
- Which account is the seed admin?
- Can a deactivated product be reactivated?
- Should an edited price apply to carts that already hold the item? Today carts read the current price.
