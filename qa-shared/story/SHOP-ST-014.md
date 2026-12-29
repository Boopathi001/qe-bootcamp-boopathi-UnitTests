# SHOP-ST-014: Product Reviews & Ratings

**Epic:** SHOP-EP-007 Customer Engagement & Retention
**Status:** Implemented in the code (the PRD still lists it as backlog)

**User Story:** As a shopper, I want to read and leave reviews on a product, so that I can decide better and share my experience.

## Scope
**In:** 1-5 star rating with optional text, review list, average and count on cards and detail page, one review per user per product.
**Out:** deleting reviews, moderation, helpful votes, sorting, persistence across restarts.

## Business Rules (as built)
- **BR1:** Rating is a whole number from 1 to 5.
- **BR2:** Text is optional, trimmed, at most 1000 characters.
- **BR3:** A second submission by the same user edits the first review.
- **BR4:** Average is rounded to 1 decimal; 0 reviews shows "No reviews yet".
- **BR5:** Reviews are listed by last update, newest first.

## API Contract (as built)
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/products/:id/reviews` | `200 { reviews, averageRating, reviewCount }` | `404 Product not found` |
| POST | `/api/products/:id/reviews` (bearer token, `{ rating, text }`) | `201` new, `200` edit: `{ review, reviews, averageRating, reviewCount }` | `401 Please log in to leave a review`, `400` validation, `404` |

`GET /api/products` and `/:id` also return `averageRating` and `reviewCount`.

## UI Elements (as built)
`reviews-section`, `reviews-summary`, `review-form`, `review-text`, `review-submit`, `review-error`, `review-login-prompt`, `review-list`, `review-{id}`, `review-rating-{id}`, `rating-{productId}`, `pdp-rating`

## Acceptance Criteria
- **AC1:** A logged-in user's 5-star review appears in the list and updates the average, with toast "Review submitted!".
- **AC2:** A logged-out visitor sees a login prompt instead of the form; an unauthenticated POST returns 401.
- **AC3:** A second submission updates the existing review (form pre-filled, button "Update review", count unchanged).
- **AC4:** A product with no reviews shows "No reviews yet".
- **AC5:** Submitting without stars shows "Please select a star rating" and sends nothing.
- **AC6:** A rating of 0, 6 or 4.5 returns 400 "Rating must be a whole number between 1 and 5".
- **AC7:** Text over 1000 characters returns 400.
- **AC8:** Ratings 5 and 4 from two users show 4.5 and a count of 2.

## Layers Touched
Frontend: `ReviewsSection`, `StarRatingInput`, `Stars`, `RatingBadge`. Backend: `routes/reviews.js`, `data/reviews.js`, `utils/reviews.js`.

## Remaining Work
Verify the ACs; no new build is implied. A failed review load currently shows as "No reviews yet" with no error.
