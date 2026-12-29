# SHOP-ST-042: Product Q&A

**Epic:** SHOP-EP-007 Customer Engagement & Retention
**Status:** Backlog

**User Story:** As a shopper, I want to ask questions about a product and see answers, so that I learn what the description doesn't say.

## Current Behaviour
Only reviews exist.

## Scope
**In:** Q&A section on Product Detail, questions and nested answers.
**Out:** editing, deleting, voting, moderation, notifications.

## Business Rules
- **BR1:** Asking requires login.
- **BR2 (proposed):** Answering requires login; support and admin answers are labelled once ST-038 exists.
- **BR3:** Questions and answers list newest first, separate from reviews.
- **BR4 (proposed):** Text is trimmed, required, at most 500 characters.

## API Contract
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/products/:id/questions` | `200 { questions }` | `404` |
| POST | `/api/products/:id/questions` `{ text }` | `201` | `400`, `401`, `404` |
| POST | `/api/products/:id/questions/:questionId/answers` `{ text }` (proposed) | `201` | `400`, `401`, `404` |

## UI Elements (proposed test IDs)
`qa-section`, `question-input`, `question-submit`, `question-{id}`, `answer-input-{id}`, `answer-submit-{id}`, `answer-{id}`, `qa-login-prompt`, `qa-empty`

## Acceptance Criteria
- **AC1:** A logged-in user's question appears immediately.
- **AC2:** Logged-out visitors get a login prompt; unauthenticated POSTs get 401.
- **AC3:** An answer appears under its own question only.
- **AC4 (proposed):** Blank or over-long text is rejected.
- **AC5 (proposed):** A product with no questions shows "No questions yet".

## Layers Touched
Frontend: new section. Backend: routes and store, following the reviews pattern.
