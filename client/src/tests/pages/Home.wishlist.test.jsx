import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../../api/client.js", () => ({
  getProducts: vi.fn(),
  addToCart: vi.fn(),
  getWishlist: vi.fn(),
  addToWishlist: vi.fn(),
  removeFromWishlist: vi.fn()
}));

import { getProducts, getWishlist, addToWishlist, removeFromWishlist } from "../../api/client.js";
import Home from "../../pages/Home.jsx";
import ToastHost from "../../components/ToastHost.jsx";

const product = { id: 1, name: "Samsung Galaxy S24", price: 799, image: "a.jpg" };
const renderHome = () =>
  render(
    <MemoryRouter>
      <Home />
      <ToastHost />
    </MemoryRouter>
  );

describe("Home wishlist heart", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getProducts.mockResolvedValue([product]);
    getWishlist.mockResolvedValue({ items: [] });
  });

  it("fills the heart and shows the added toast on click (AC1)", async () => {
    addToWishlist.mockResolvedValue({ items: [product] });
    renderHome();
    const heart = await screen.findByTestId("wishlist-toggle-1");
    expect(heart).toHaveTextContent("\u2661");
    fireEvent.click(heart);
    expect(await screen.findByText("Added to wishlist!")).toBeInTheDocument();
    expect(heart).toHaveTextContent("\u2665");
    expect(heart).toHaveAttribute("aria-pressed", "true");
  });

  it("returns a filled heart to outline on click (AC2)", async () => {
    getWishlist.mockResolvedValue({ items: [product] });
    removeFromWishlist.mockResolvedValue({ items: [] });
    renderHome();
    const heart = await screen.findByTestId("wishlist-toggle-1");
    await waitFor(() => expect(heart).toHaveTextContent("\u2665"));
    fireEvent.click(heart);
    await waitFor(() => expect(heart).toHaveTextContent("\u2661"));
    expect(heart).toHaveAttribute("aria-pressed", "false");
  });
});
