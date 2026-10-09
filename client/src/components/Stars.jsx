import { starFills } from "../utils/rating.js";

export default function Stars({ value }) {
  return (
    <span className="stars" aria-hidden="true">
      {starFills(value).map((fill, i) => (
        <span key={i} className="star" style={{ "--fill": `${fill * 100}%` }}>★</span>
      ))}
    </span>
  );
}
