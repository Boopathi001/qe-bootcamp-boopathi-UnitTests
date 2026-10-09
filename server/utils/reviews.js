export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const MAX_TEXT_LENGTH = 1000;

export function calculateAverage(reviews) {
  if (!reviews.length) return 0;
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

export function summarize(reviews) {
  return { averageRating: calculateAverage(reviews), reviewCount: reviews.length };
}

// Returns { rating, text } when valid, otherwise throws an Error with a user-facing message.
export function validateReview({ rating, text } = {}) {
  if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) {
    throw new Error(`Rating must be a whole number between ${MIN_RATING} and ${MAX_RATING}`);
  }
  if (text !== undefined && text !== null && typeof text !== "string") {
    throw new Error("Review text must be a string");
  }
  const cleanText = (text || "").trim();
  if (cleanText.length > MAX_TEXT_LENGTH) {
    throw new Error(`Review text must be at most ${MAX_TEXT_LENGTH} characters`);
  }
  return { rating, text: cleanText };
}
