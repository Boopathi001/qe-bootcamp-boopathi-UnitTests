import { MAX_STARS } from "../utils/rating.js";

export default function StarRatingInput({ value, onChange, disabled = false }) {
  return (
    <div className="star-input" role="radiogroup" aria-label="Your rating" data-testid="star-input">
      {Array.from({ length: MAX_STARS }, (_, i) => {
        const n = i + 1;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
            data-testid={`star-${n}`}
            className={n <= value ? "star-btn on" : "star-btn"}
            disabled={disabled}
            onClick={() => onChange(n)}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
