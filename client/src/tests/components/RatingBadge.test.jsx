import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import RatingBadge from "../../components/RatingBadge.jsx";

describe("RatingBadge", () => {
  it("shows 'No reviews yet' instead of zero stars when there are no reviews (AC4)", () => {
    render(<RatingBadge averageRating={0} reviewCount={0} />);
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
    expect(screen.queryByText("0.0")).not.toBeInTheDocument();
    expect(screen.queryByText("★")).not.toBeInTheDocument();
  });

  it("shows average and count", () => {
    render(<RatingBadge averageRating={4.5} reviewCount={2} />);
    expect(screen.getByTestId("rating-badge-average")).toHaveTextContent("4.5");
    expect(screen.getByTestId("rating-badge-count")).toHaveTextContent("(2 reviews)");
    expect(screen.getByLabelText("Rated 4.5 out of 5 from 2 reviews")).toBeInTheDocument();
  });

  it("uses singular for one review", () => {
    render(<RatingBadge averageRating={5} reviewCount={1} />);
    expect(screen.getByTestId("rating-badge-count")).toHaveTextContent("(1 review)");
  });

  it("defaults to the empty state with no props", () => {
    render(<RatingBadge />);
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
  });
});
