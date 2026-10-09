import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../../pages/Home.jsx";
import * as api from "../../api/client.js";

vi.mock("../../api/client.js", () => ({ getProducts: vi.fn(), addToCart: vi.fn() }));

describe("Home product cards", () => {
  it("show rating badge or empty state per product", async () => {
    api.getProducts.mockResolvedValue([
      { id: 1, name: "A", price: 1, image: "a.svg", averageRating: 4, reviewCount: 3 },
      { id: 2, name: "B", price: 2, image: "b.svg", averageRating: 0, reviewCount: 0 }
    ]);
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByTestId("rating-1-average")).toHaveTextContent("4.0");
    expect(screen.getByTestId("rating-1-count")).toHaveTextContent("(3 reviews)");
    expect(screen.getByTestId("rating-2")).toHaveTextContent("No reviews yet");
  });
});
