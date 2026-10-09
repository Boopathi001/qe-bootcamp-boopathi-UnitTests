import { summarize } from "../utils/reviews.js";

const reviewsByProduct = new Map();

export function getReviews(productId) {
  return [...(reviewsByProduct.get(Number(productId)) || [])].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

export function getRatingSummary(productId) {
  return summarize(reviewsByProduct.get(Number(productId)) || []);
}

// One review per user per product: a second submission edits the existing one.
export function upsertReview(productId, user, { rating, text }) {
  const key = Number(productId);
  const list = reviewsByProduct.get(key) || [];
  const now = new Date().toISOString();
  const existing = list.find((r) => r.userId === user.id);
  if (existing) {
    Object.assign(existing, { rating, text, updatedAt: now });
    return { review: existing, created: false };
  }
  const review = {
    id: `${key}-${user.id}`,
    productId: key,
    userId: user.id,
    username: user.username,
    rating,
    text,
    createdAt: now,
    updatedAt: now
  };
  reviewsByProduct.set(key, [...list, review]);
  return { review, created: true };
}

export function clearReviews() {
  reviewsByProduct.clear();
}
