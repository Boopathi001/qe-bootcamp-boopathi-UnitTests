import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ReviewsSection from "../../components/ReviewsSection.jsx";
import * as api from "../../api/client.js";

vi.mock("../../api/client.js", () => ({ getReviews: vi.fn(), submitReview: vi.fn() }));

const me = { id: 1, username: "testuser", token: "mock-token-1" };
const empty = { reviews: [], averageRating: 0, reviewCount: 0 };
const review = (over = {}) => ({
  id: "1-1", productId: 1, userId: 1, username: "testuser", rating: 5, text: "Great", updatedAt: "2026-01-01", ...over
});

const renderSection = (props = {}) =>
  render(<MemoryRouter><ReviewsSection productId={1} {...props} /></MemoryRouter>);

const toasts = [];
const onToast = (e) => toasts.push(e.detail.message);

beforeEach(() => {
  vi.clearAllMocks();
  toasts.length = 0;
  window.addEventListener("shopnest:toast", onToast);
  api.getReviews.mockResolvedValue(empty);
  localStorage.setItem("user", JSON.stringify(me));
  return () => window.removeEventListener("shopnest:toast", onToast);
});

describe("ReviewsSection loading", () => {
  it("fetches reviews for the given product", async () => {
    renderSection();
    await waitFor(() => expect(api.getReviews).toHaveBeenCalledWith(1));
  });

  it("stays on the empty state when loading reviews fails", async () => {
    api.getReviews.mockRejectedValue(new Error("boom"));
    renderSection();
    expect(await screen.findByText("No reviews yet")).toBeInTheDocument();
    expect(screen.queryByTestId("review-list")).not.toBeInTheDocument();
  });
});

describe("ReviewsSection list", () => {
  it("renders every review with its username, rating label and text", async () => {
    api.getReviews.mockResolvedValue({
      reviews: [
        review({ id: "1-2", userId: 2, username: "demo", rating: 3, text: "Okay" }),
        review({ id: "1-3", userId: 3, username: "ann", rating: 4, text: "" })
      ],
      averageRating: 3.5,
      reviewCount: 2
    });
    renderSection();
    expect(await screen.findByTestId("review-1-2")).toHaveTextContent("demo");
    expect(screen.getByTestId("review-rating-1-2")).toHaveAttribute("aria-label", "3 out of 5 stars");
    expect(screen.getByTestId("review-rating-1-3")).toHaveAttribute("aria-label", "4 out of 5 stars");
    expect(screen.getByText("Okay")).toBeInTheDocument();
    expect(screen.getByTestId("review-1-3").querySelector("p")).toBeNull();
  });

  it("shows 'Write a review' when the user has not reviewed yet, even if others have", async () => {
    api.getReviews.mockResolvedValue({
      reviews: [review({ userId: 2, username: "demo" })], averageRating: 5, reviewCount: 1
    });
    renderSection();
    expect(await screen.findByText("Write a review")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit review" })).toBeInTheDocument();
    expect(screen.getByTestId("review-text")).toHaveValue("");
  });
});

describe("ReviewsSection submit", () => {
  it("submits an empty text when the user only picks a rating", async () => {
    api.submitReview.mockResolvedValue({ review: review(), reviews: [review({ text: "" })], averageRating: 4, reviewCount: 1 });
    renderSection();
    await userEvent.click(await screen.findByTestId("star-4"));
    await userEvent.click(screen.getByTestId("review-submit"));
    expect(api.submitReview).toHaveBeenCalledWith(1, { rating: 4, text: "" }, "mock-token-1");
  });

  it("shows a 'Review submitted!' toast for a new review", async () => {
    api.submitReview.mockResolvedValue({ review: review(), reviews: [review()], averageRating: 5, reviewCount: 1 });
    renderSection();
    await userEvent.click(await screen.findByTestId("star-5"));
    await userEvent.click(screen.getByTestId("review-submit"));
    await screen.findByTestId("review-1-1");
    expect(toasts).toContain("Review submitted!");
  });

  it("shows a 'Review updated!' toast when editing", async () => {
    api.getReviews.mockResolvedValue({ reviews: [review()], averageRating: 5, reviewCount: 1 });
    api.submitReview.mockResolvedValue({
      review: review({ rating: 1 }), reviews: [review({ rating: 1 })], averageRating: 1, reviewCount: 1
    });
    renderSection();
    await userEvent.click(await screen.findByTestId("star-1"));
    await userEvent.click(screen.getByRole("button", { name: "Update review" }));
    await waitFor(() => expect(toasts).toContain("Review updated!"));
  });

  it("works without an onSummaryChange callback", async () => {
    api.submitReview.mockResolvedValue({ review: review(), reviews: [review()], averageRating: 5, reviewCount: 1 });
    renderSection();
    await userEvent.click(await screen.findByTestId("star-5"));
    await userEvent.click(screen.getByTestId("review-submit"));
    expect(await screen.findByTestId("review-1-1")).toBeInTheDocument();
  });

  it("disables the form while the request is in flight, then re-enables it", async () => {
    let resolve;
    api.submitReview.mockReturnValue(new Promise((r) => { resolve = r; }));
    renderSection();
    await userEvent.click(await screen.findByTestId("star-5"));
    await userEvent.click(screen.getByTestId("review-submit"));
    expect(screen.getByTestId("review-submit")).toBeDisabled();
    expect(screen.getByTestId("star-3")).toBeDisabled();
    resolve({ review: review(), reviews: [review()], averageRating: 5, reviewCount: 1 });
    await waitFor(() => expect(screen.getByTestId("review-submit")).toBeEnabled());
  });

  it("clears a previous error before a new attempt and re-enables after failure", async () => {
    api.submitReview.mockRejectedValueOnce(new Error("Nope"));
    renderSection();
    await userEvent.click(await screen.findByTestId("review-submit"));
    expect(screen.getByTestId("review-error")).toHaveTextContent("Please select a star rating");
    await userEvent.click(screen.getByTestId("star-2"));
    await userEvent.click(screen.getByTestId("review-submit"));
    expect(await screen.findByTestId("review-error")).toHaveTextContent("Nope");
    expect(screen.getByTestId("review-submit")).toBeEnabled();
  });

  it("limits review text to 1000 characters", async () => {
    renderSection();
    expect(await screen.findByTestId("review-text")).toHaveAttribute("maxlength", "1000");
  });
});
