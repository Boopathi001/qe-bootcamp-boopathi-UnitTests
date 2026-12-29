# SHOP-ST-033: Downloadable Invoice / Receipt (PDF)

**Epic:** SHOP-EP-006 Order Management & Fulfillment
**Status:** Backlog

**User Story:** As a customer, I want to download a PDF invoice, so that I have a record for expenses or warranty.

## Current Behaviour
Order details are on screen only. Stored orders have items, subtotal, discount, total, coupon and date.

## Scope
**In:** "Download invoice" on confirmation and order detail; server-generated PDF (proposed, so authorisation is enforced).
**Out:** emailing invoices, branding options, guest invoices (proposed).

## Business Rules
- **BR1:** Contains order ID, date, line items, subtotal, discounts, tax and shipping where they exist, and total.
- **BR2:** Amounts match the stored order to the cent.
- **BR3:** Only the owner may download.

## API Contract
`GET /api/orders/:orderId/invoice` returns `200 application/pdf`; `401` without a session; `404` for unknown or another user's order.

## UI Elements (proposed test IDs)
`download-invoice`, `invoice-error`

## Acceptance Criteria
- **AC1:** The PDF lists every line item.
- **AC2:** Its total equals the confirmation total.
- **AC3:** An unknown or unauthorised order is rejected with a clear error, not a broken file.
- **AC4 (proposed):** The file is named `invoice-<orderId>.pdf`.
- **AC5 (proposed):** Guests see no download control.

## Layers Touched
Frontend: download action (must send the bearer token, so fetch as a blob). Backend: PDF route and library.

## Dependencies
ST-012 (built). ST-030 and ST-031 add shipping and tax lines.

## Open Questions
- Which PDF library?
- If guests need invoices, the client-side option is required.
