import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../../api/client.js", () => ({
  getCart: vi.fn(),
  addToCart: vi.fn(),
  getWishlist: vi.fn(),
  removeFromWishlist: vi.fn()
}));

import { getCart, addToCart, getWishlist, removeFromWishlist } from "../../api/client.js";
import App from "../../App.jsx";

const phone = { id: 1, name: "Samsung Galaxy S24", price: 799, image: "a.jpg" };
const nokia = { id: 3, name: "Nokia Edge", price: 299, image: "b.jpg" };
const cartWithOne = { items: [{ productId: 1, quantity: 1 }], total: 799 };

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/wishlist"]}>
      <App />
    </MemoryRouter>
  );
const click = async (testId) => fireEvent.click(await screen.findByTestId(testId));

describe("Wishlist page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getCart.mockResolvedValue({ items: [], total: 0 });
    getWishlist.mockResolvedValue({ items: [phone, nokia] });
    addToCart.mockResolvedValue(cartWithOne);
    removeFromWishlist.mockResolvedValue({ items: [nokia] });
  });

  it("shows image, name and price for each saved product (AC4)", async () => {
    renderPage();
    for (const p of [phone, nokia]) {
      const row = await screen.findByTestId(`wishlist-item-${p.id}`);
      expect(row).toHaveTextContent(p.name);
      expect(row).toHaveTextContent(`$${p.price}`);
      expect(screen.getByRole("img", { name: p.name })).toHaveAttribute("src", p.image);
    }
  });

  it("shows the empty message and no list for an empty wishlist (AC5)", async () => {
    getWishlist.mockResolvedValue({ items: [] });
    renderPage();
    expect(await screen.findByTestId("wishlist-empty")).toHaveTextContent("Your wishlist is empty");
    expect(screen.queryByTestId("wishlist-items")).not.toBeInTheDocument();
  });

  it("shows a loading message while the wishlist is pending", () => {
    getWishlist.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId("wishlist-loading")).toBeInTheDocument();
  });

  it("shows the error instead of loading when the wishlist cannot be fetched", async () => {
    getWishlist.mockRejectedValue(new Error("Server down"));
    renderPage();
    expect(await screen.findByTestId("wishlist-error")).toHaveTextContent("Server down");
    expect(screen.queryByTestId("wishlist-loading")).not.toBeInTheDocument();
  });

  it("move to cart adds quantity 1, removes the item and updates the badge (AC6)", async () => {
    renderPage();
    await click("wishlist-move-1");
    await waitFor(() => expect(screen.queryByTestId("wishlist-item-1")).not.toBeInTheDocument());
    expect(addToCart).toHaveBeenCalledWith(expect.any(String), 1, 1);
    expect(removeFromWishlist).toHaveBeenCalledWith(expect.any(String), 1);
    expect(screen.getByTestId("cart-count")).toHaveTextContent("(1)");
  });

  it("keeps the item when move to cart cannot add it to the cart", async () => {
    addToCart.mockRejectedValue(new Error("Cart failed"));
    renderPage();
    await click("wishlist-move-1");
    expect(await screen.findByTestId("wishlist-error")).toHaveTextContent("Cart failed");
    expect(removeFromWishlist).not.toHaveBeenCalled();
    expect(screen.getByTestId("wishlist-item-1")).toBeInTheDocument();
  });

  it("shows an error when the item cannot be removed after moving to cart", async () => {
    removeFromWishlist.mockRejectedValue(new Error("Remove failed"));
    renderPage();
    await click("wishlist-move-1");
    expect(await screen.findByTestId("wishlist-error")).toHaveTextContent("Remove failed");
    expect(screen.getByTestId("wishlist-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("cart-count")).toHaveTextContent("(1)");
  });

  it("remove drops the item and leaves the cart alone (AC7)", async () => {
    renderPage();
    await click("wishlist-remove-1");
    await waitFor(() => expect(screen.queryByTestId("wishlist-item-1")).not.toBeInTheDocument());
    expect(screen.getByTestId("wishlist-item-3")).toBeInTheDocument();
    expect(addToCart).not.toHaveBeenCalled();
    expect(screen.getByTestId("cart-count")).toHaveTextContent("(0)");
  });

  it("keeps the item and shows an error when remove fails", async () => {
    removeFromWishlist.mockRejectedValue(new Error("Remove failed"));
    renderPage();
    await click("wishlist-remove-1");
    expect(await screen.findByTestId("wishlist-error")).toHaveTextContent("Remove failed");
    expect(screen.getByTestId("wishlist-item-1")).toBeInTheDocument();
  });

  it("disables every action button while a request is pending", async () => {
    removeFromWishlist.mockReturnValue(new Promise(() => {}));
    renderPage();
    await click("wishlist-remove-1");
    for (const id of ["wishlist-remove-1", "wishlist-move-1", "wishlist-remove-3", "wishlist-move-3"]) {
      expect(screen.getByTestId(id)).toBeDisabled();
    }
  });

  it.each(["nav-wishlist", "footer-wishlist"])("%s links to the wishlist page", (testId) => {
    renderPage();
    expect(screen.getByTestId(testId)).toHaveAttribute("href", "/wishlist");
  });
});
