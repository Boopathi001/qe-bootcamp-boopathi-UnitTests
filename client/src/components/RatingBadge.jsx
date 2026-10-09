import { formatRating, reviewCountLabel } from "../utils/rating.js";
import Stars from "./Stars.jsx";

export default function RatingBadge({ averageRating = 0, reviewCount = 0, testId = "rating-badge" }) {
  if (!reviewCount) {
    return <span className="rating-badge rating-none" data-testid={testId}>No reviews yet</span>;
  }
  return (
    <span
      className="rating-badge"
      data-testid={testId}
      aria-label={`Rated ${formatRating(averageRating)} out of 5 from ${reviewCountLabel(reviewCount)}`}
    >
      <Stars value={averageRating} />
      <strong data-testid={`${testId}-average`}>{formatRating(averageRating)}</strong>
      <span className="rating-count" data-testid={`${testId}-count`}>({reviewCountLabel(reviewCount)})</span>
    </span>
  );
}
