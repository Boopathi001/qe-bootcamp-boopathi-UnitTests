# SHOP-ST-001: Contact Us Module - Form Submission

**Epic:** SHOP-EP-008 Content & Support Pages
**Status:** Implemented

**User Story:** As a visitor, I want to send a message from the Contact Us page, so that I can reach ShopNest with a question.

## Behaviour (as built)
`/contact` has Email, Name and Message fields. It is client-side only: no API call, and nothing is stored or sent.

## Business Rules
- **BR1:** All three fields must be non-empty.
- **BR2:** Email format is not validated; whitespace-only values are accepted.
- **BR3:** With an empty field, nothing happens and no error shows.

## UI Elements
`contact-page`, `contact-email`, `contact-name`, `contact-message`, `contact-submit`, `contact-sent`

## Acceptance Criteria
- **AC1:** With all fields filled, the form is replaced by "Thanks {name}, we received your message and will reply to {email} soon."
- **AC2:** With any field empty, the form stays and no message shows.
- **AC3:** No network request is made on submit.

## Layers Touched
Frontend only: `pages/Contact.jsx`.

## Known Limitations
No validation message and no backend. A real backend is a proposed future enhancement, alongside SHOP-ST-019.
