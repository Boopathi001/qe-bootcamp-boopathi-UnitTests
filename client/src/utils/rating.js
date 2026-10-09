export const MAX_STARS = 5;

export function formatRating(averageRating) {
  return Number(averageRating).toFixed(1);
}

export function reviewCountLabel(count) {
  return `${count} ${count === 1 ? "review" : "reviews"}`;
}

// Per-star fill for a display row: 1 (full), 0 (empty), or a fraction for the partial star.
export function starFills(averageRating, max = MAX_STARS) {
  return Array.from({ length: max }, (_, i) =>
    Math.min(1, Math.max(0, Math.round((averageRating - i) * 10) / 10))
  );
}
