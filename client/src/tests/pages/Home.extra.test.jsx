import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Home from "../../pages/Home.jsx";
import * as api from "../../api/client.js";

vi.mock("../../api/client.js", () => ({ getProducts: vi.fn(), addToCart: vi.fn() }));

const renderHome = (url = "/") => render(<MemoryRouter initialEntries={[url]}><Home /></MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  api.getProducts.mockResolvedValue([]);
});

describe("Home rating badges", () => {
  it("pluralises the review count and uses the singular for one review", async () => {
    api.getProducts.mockResolvedValue([
      { id: 1, name: "A", price: 1, image: "a.svg", averageRating: 5, reviewCount: 1 }
    ]);
    renderHome();
    expect(await screen.findByTestId("rating-1-count")).toHaveTextContent("(1 review)");
  });

  it("falls back to 'No reviews yet' when rating fields are missing", async () => {
    api.getProducts.mockResolvedValue([{ id: 3, name: "C", price: 3, image: "c.svg" }]);
    renderHome();
    expect(await screen.findByTestId("rating-3")).toHaveTextContent("No reviews yet");
  });

  it("exposes an accessible label on the rating badge", async () => {
    api.getProducts.mockResolvedValue([
      { id: 1, name: "A", price: 1, image: "a.svg", averageRating: 4.5, reviewCount: 2 }
    ]);
    renderHome();
    expect(await screen.findByLabelText("Rated 4.5 out of 5 from 2 reviews")).toBeInTheDocument();
  });
});

describe("Home data loading and filtering", () => {
  it("renders no product cards when the request fails", async () => {
    api.getProducts.mockRejectedValue(new Error("down"));
    renderHome();
    expect(await screen.findByTestId("product-grid")).toBeEmptyDOMElement();
  });

  it("requests the category from the URL and re-fetches on filter click", async () => {
    renderHome("/?category=laptops");
    await screen.findByTestId("product-grid");
    expect(api.getProducts).toHaveBeenCalledWith("laptops");
    await userEvent.click(screen.getByTestId("filter-phones"));
    expect(api.getProducts).toHaveBeenLastCalledWith("phones");
    await userEvent.click(screen.getByTestId("filter-all"));
    expect(api.getProducts).toHaveBeenLastCalledWith("");
  });
});

describe("Home add to cart", () => {
  it("adds one unit and shows a toast", async () => {
    api.getProducts.mockResolvedValue([
      { id: 2, name: "B", price: 2, image: "b.svg", averageRating: 0, reviewCount: 0 }
    ]);
    api.addToCart.mockResolvedValue({ items: [] });
    const toasts = [];
    const onToast = (e) => toasts.push(e.detail.message);
    window.addEventListener("shopnest:toast", onToast);
    renderHome();
    await userEvent.click(await screen.findByTestId("add-to-cart-2"));
    window.removeEventListener("shopnest:toast", onToast);
    expect(api.addToCart).toHaveBeenCalledWith(expect.any(String), 2, 1);
    expect(toasts).toContain("Product added to cart!");
  });
});
