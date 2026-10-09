import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ReviewsSection from "../../components/ReviewsSection.jsx";
import * as api from "../../api/client.js";

vi.mock("../../api/client.js", () => ({ getReviews: vi.fn(), submitReview: vi.fn() }));

const user = { id: 1, username: "testuser", token: "mock-token-1" };
const empty = { reviews: [], averageRating: 0, reviewCount: 0 };
const review = (over = {}) => ({
  id: "1-1", productId: 1, userId: 1, username: "testuser", rating: 5, text: "Great", updatedAt: "2026-01-01", ...over
});

const renderSection = (props = {}) =>
  render(<MemoryRouter><ReviewsSection productId={1} {...props} /></MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  api.getReviews.mockResolvedValue(empty);
});

describe("ReviewsSection - logged out", () => {
  it("blocks reviewing with a prompt to log in (AC2)", async () => {
    renderSection();
    expect(await screen.findByTestId("review-login-prompt")).toHaveTextContent("Log in to leave a review");
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(screen.queryByTestId("review-form")).not.toBeInTheDocument();
  });
});

describe("ReviewsSection - logged in", () => {
  beforeEach(() => localStorage.setItem("user", JSON.stringify(user)));

  it("shows 'No reviews yet' when empty (AC4)", async () => {
    renderSection();
    expect(await screen.findByText("No reviews yet")).toBeInTheDocument();
    expect(screen.queryByTestId("review-list")).not.toBeInTheDocument();
  });

  it("requires a star rating before submitting", async () => {
    renderSection();
    await userEvent.click(await screen.findByTestId("review-submit"));
    expect(screen.getByTestId("review-error")).toHaveTextContent("Please select a star rating");
    expect(api.submitReview).not.toHaveBeenCalled();
  });

  it("submits a 5-star review with text and updates list and average (AC1)", async () => {
    const onSummaryChange = vi.fn();
    api.submitReview.mockResolvedValue({
      review: review(), reviews: [review()], averageRating: 5, reviewCount: 1
    });
    renderSection({ onSummaryChange });

    await userEvent.click(await screen.findByTestId("star-5"));
    await userEvent.type(screen.getByTestId("review-text"), "Great");
    await userEvent.click(screen.getByTestId("review-submit"));

    expect(api.submitReview).toHaveBeenCalledWith(1, { rating: 5, text: "Great" }, "mock-token-1");
    expect(await screen.findByTestId("review-1-1")).toHaveTextContent("Great");
    expect(screen.getByTestId("reviews-summary-average")).toHaveTextContent("5.0");
    expect(screen.getByTestId("reviews-summary-count")).toHaveTextContent("(1 review)");
    expect(onSummaryChange).toHaveBeenCalledWith({ averageRating: 5, reviewCount: 1 });
  });

  it("pre-fills an existing review and edits it in place (AC3)", async () => {
    const edited = review({ rating: 2, text: "Meh" });
    api.getReviews.mockResolvedValue({ reviews: [review()], averageRating: 5, reviewCount: 1 });
    api.submitReview.mockResolvedValue({ review: edited, reviews: [edited], averageRating: 2, reviewCount: 1 });
    renderSection();

    expect(await screen.findByText("Edit your review")).toBeInTheDocument();
    expect(screen.getByTestId("review-text")).toHaveValue("Great");
    expect(screen.getByTestId("star-5")).toBeChecked();

    await userEvent.click(screen.getByTestId("star-2"));
    await userEvent.clear(screen.getByTestId("review-text"));
    await userEvent.type(screen.getByTestId("review-text"), "Meh");
    await userEvent.click(screen.getByRole("button", { name: "Update review" }));

    await waitFor(() => expect(screen.getByTestId("reviews-summary-average")).toHaveTextContent("2.0"));
    expect(screen.getAllByTestId("review-1-1")).toHaveLength(1);
    expect(screen.getByTestId("review-1-1")).toHaveTextContent("Meh");
    expect(screen.getByTestId("reviews-summary-count")).toHaveTextContent("(1 review)");
  });

  it("shows the server error when submission fails", async () => {
    api.submitReview.mockRejectedValue(new Error("Please log in to leave a review"));
    renderSection();
    await userEvent.click(await screen.findByTestId("star-3"));
    await userEvent.click(screen.getByTestId("review-submit"));
    expect(await screen.findByTestId("review-error")).toHaveTextContent("Please log in to leave a review");
  });
});
