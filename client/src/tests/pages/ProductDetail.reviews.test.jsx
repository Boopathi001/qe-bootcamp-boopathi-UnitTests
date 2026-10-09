import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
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

describe("ProductDetail rating", () => {
  it("shows 'No reviews yet' for an unreviewed product", async () => {
    api.getProduct.mockResolvedValue(product());
    renderPage();
    expect(await screen.findByTestId("pdp-rating")).toHaveTextContent("No reviews yet");
    expect(screen.getByTestId("reviews-section")).toBeInTheDocument();
  });

  it("shows the server-computed average and count", async () => {
    api.getProduct.mockResolvedValue(product({ averageRating: 4.5, reviewCount: 2 }));
    renderPage();
    expect(await screen.findByTestId("pdp-rating-average")).toHaveTextContent("4.5");
    expect(screen.getByTestId("pdp-rating-count")).toHaveTextContent("(2 reviews)");
  });
});
