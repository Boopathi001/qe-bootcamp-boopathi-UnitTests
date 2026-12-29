import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

const product = { id: 1, name: "Samsung Galaxy S24", price: 799, image: "a.jpg", description: "Phone" };

vi.mock("../../api/client.js", () => ({
  getProduct: vi.fn(() => Promise.resolve(product)),
  addToCart: vi.fn(),
  getReviews: vi.fn(() => Promise.resolve({ reviews: [], averageRating: 0, reviewCount: 0 })),
  submitReview: vi.fn(),
  getWishlist: vi.fn(() => Promise.resolve({ items: [] })),
  addToWishlist: vi.fn(() => Promise.resolve({ items: [product] })),
  removeFromWishlist: vi.fn(() => Promise.resolve({ items: [] }))
}));

import ProductDetail from "../../pages/ProductDetail.jsx";

describe("ProductDetail wishlist button", () => {
  it("switches the label to remove and back again (AC3)", async () => {
    render(
      <MemoryRouter initialEntries={["/product/1"]}>
        <Routes>
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      </MemoryRouter>
    );
    const button = await screen.findByTestId("pdp-wishlist-toggle");
    expect(button).toHaveTextContent("Add to wishlist");
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveTextContent("Remove from wishlist"));
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveTextContent("Add to wishlist"));
  });
});
