import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReviews, submitReview } from "../api/client.js";
import { getUser } from "../utils/session.js";
import { showToast } from "../utils/toast.js";
import StarRatingInput from "./StarRatingInput.jsx";
import RatingBadge from "./RatingBadge.jsx";
import Stars from "./Stars.jsx";

export default function ReviewsSection({ productId, onSummaryChange }) {
  const user = getUser();
  const [data, setData] = useState({ reviews: [], averageRating: 0, reviewCount: 0 });
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getReviews(productId).then(setData).catch(() => {});
  }, [productId]);

  const myReview = user && data.reviews.find((r) => r.userId === user.id);

  // Pre-fill the form with the user's existing review so a resubmit is clearly an edit.
  useEffect(() => {
    if (myReview) {
      setRating(myReview.rating);
      setText(myReview.text);
    }
  }, [myReview?.id, myReview?.updatedAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!rating) {
      setError("Please select a star rating");
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitReview(productId, { rating, text }, user.token);
      setData({ reviews: result.reviews, averageRating: result.averageRating, reviewCount: result.reviewCount });
      onSummaryChange?.({ averageRating: result.averageRating, reviewCount: result.reviewCount });
      showToast(myReview ? "Review updated!" : "Review submitted!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="reviews" data-testid="reviews-section">
      <h3>Customer Reviews</h3>
      <RatingBadge averageRating={data.averageRating} reviewCount={data.reviewCount} testId="reviews-summary" />

      {user ? (
        <form className="review-form" onSubmit={handleSubmit} data-testid="review-form">
          <h4>{myReview ? "Edit your review" : "Write a review"}</h4>
          <StarRatingInput value={rating} onChange={setRating} disabled={submitting} />
          <textarea
            data-testid="review-text"
            placeholder="Share your experience (optional)"
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {error && <p className="error" role="alert" data-testid="review-error">{error}</p>}
          <button type="submit" data-testid="review-submit" disabled={submitting}>
            {myReview ? "Update review" : "Submit review"}
          </button>
        </form>
      ) : (
        <p className="review-login-prompt" data-testid="review-login-prompt">
          <Link to="/login">Log in</Link> to leave a review.
        </p>
      )}

      {data.reviews.length > 0 && (
        <ul className="review-list" data-testid="review-list">
          {data.reviews.map((r) => (
            <li key={r.id} data-testid={`review-${r.id}`}>
              <div className="review-head">
                <strong>{r.username}</strong>
                <span role="img" aria-label={`${r.rating} out of 5 stars`} data-testid={`review-rating-${r.id}`}><Stars value={r.rating} /></span>
              </div>
              {r.text && <p>{r.text}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
