import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProductDetail from "../../pages/ProductDetail.jsx";
import * as api from "../../api/client.js";

vi.mock("../../api/client.js", () => ({
  getProduct: vi.fn(), addToCart: vi.fn(), getReviews: vi.fn(), submitReview: vi.fn()
}));

const product = (over = {}) => ({
  id: 1, name: "Samsung Galaxy S24", price: 799, description: "Phone", image: "x.svg",
  averageRating: 0, reviewCount: 0, ...over
});

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/product/1"]}>
      <Routes><Route path="/product/:id" element={<ProductDetail />} /></Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  api.getReviews.mockResolvedValue({ reviews: [], averageRating: 0, reviewCount: 0 });
});

describe("ProductDetail", () => {
  it("shows a loading message when the product cannot be fetched", async () => {
    api.getProduct.mockRejectedValue(new Error("Product not found"));
    renderPage();
    expect(await screen.findByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByTestId("reviews-section")).not.toBeInTheDocument();
  });

  it("requests the product from the route id", async () => {
    api.getProduct.mockResolvedValue(product());
    renderPage();
    await screen.findByTestId("product-detail-page");
    expect(api.getProduct).toHaveBeenCalledWith("1");
    expect(api.getReviews).toHaveBeenCalledWith(1);
  });

  it("updates the top rating badge after a review is submitted", async () => {
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "testuser", token: "mock-token-1" }));
    api.getProduct.mockResolvedValue(product());
    const saved = { id: "1-1", userId: 1, username: "testuser", rating: 4, text: "", updatedAt: "2026-01-01" };
    api.submitReview.mockResolvedValue({ review: saved, reviews: [saved], averageRating: 4, reviewCount: 1 });
    renderPage();

    expect(await screen.findByTestId("pdp-rating")).toHaveTextContent("No reviews yet");
    await userEvent.click(await screen.findByTestId("star-4"));
    await userEvent.click(screen.getByTestId("review-submit"));

    expect(await screen.findByTestId("pdp-rating-average")).toHaveTextContent("4.0");
    expect(screen.getByTestId("pdp-rating-count")).toHaveTextContent("(1 review)");
  });

  it("adds the product to the cart and shows a toast", async () => {
    api.getProduct.mockResolvedValue(product());
    api.addToCart.mockResolvedValue({ items: [] });
    const toasts = [];
    const onToast = (e) => toasts.push(e.detail.message);
    window.addEventListener("shopnest:toast", onToast);
    renderPage();
    await userEvent.click(await screen.findByTestId("pdp-add-to-cart"));
    window.removeEventListener("shopnest:toast", onToast);
    expect(api.addToCart).toHaveBeenCalledWith(expect.any(String), 1, 1);
    expect(toasts).toContain("Product added to cart!");
  });
});
