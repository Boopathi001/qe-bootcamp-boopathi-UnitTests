import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

vi.mock("../api/client.js", () => ({
  getOrders: vi.fn(),
  getOrder: vi.fn()
}));

import { getOrders, getOrder } from "../api/client.js";
import Orders from "../pages/Orders.jsx";
import OrderDetail from "../pages/OrderDetail.jsx";
import RequireLogin from "../components/RequireLogin.jsx";
import { setUser } from "../utils/session.js";

const placedAt = new Date(2026, 4, 3, 12).getTime();

const renderApp = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div data-testid="login-page" />} />
        <Route path="/orders" element={<RequireLogin><Orders /></RequireLogin>} />
        <Route path="/orders/:orderId" element={<RequireLogin><OrderDetail /></RequireLogin>} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  setUser({ id: 1, username: "testuser", token: "mock-token-1" });
});

describe("Orders list page", () => {
  it("redirects to login when logged out", () => {
    localStorage.clear();
    renderApp("/orders");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
    expect(getOrders).not.toHaveBeenCalled();
  });

  it("shows a loading state then orders in API order with id, date, count and total (AC1)", async () => {
    getOrders.mockResolvedValue({
      orders: [
        { orderId: "ORD-2", placedAt, itemCount: 3, total: 90 },
        { orderId: "ORD-1", placedAt, itemCount: 1, total: 20.5 }
      ]
    });
    renderApp("/orders");
    expect(screen.getByTestId("orders-loading")).toBeInTheDocument();
    const rows = await screen.findAllByTestId(/^order-row-/);
    expect(rows.map((r) => r.dataset.testid)).toEqual(["order-row-ORD-2", "order-row-ORD-1"]);
    expect(rows[0]).toHaveTextContent("ORD-2");
    expect(rows[0]).toHaveTextContent("May 3, 2026");
    expect(rows[0]).toHaveTextContent("3 items");
    expect(rows[0]).toHaveTextContent("$90.00");
    expect(rows[1]).toHaveTextContent("1 item");
    expect(rows[1]).toHaveTextContent("$20.50");
  });

  it("shows an empty state, not an error, when there are no orders (AC4)", async () => {
    getOrders.mockResolvedValue({ orders: [] });
    renderApp("/orders");
    expect(await screen.findByTestId("orders-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("orders-error")).not.toBeInTheDocument();
  });

  it("shows an error when the request fails", async () => {
    getOrders.mockRejectedValue(new Error("Authentication required"));
    renderApp("/orders");
    expect(await screen.findByTestId("orders-error")).toHaveTextContent("Authentication required");
  });

  it("opens the order detail when a row is clicked (AC2)", async () => {
    getOrders.mockResolvedValue({ orders: [{ orderId: "ORD-1", placedAt, itemCount: 1, total: 20 }] });
    getOrder.mockResolvedValue({
      orderId: "ORD-1",
      placedAt,
      subtotal: 20,
      discount: 0,
      total: 20,
      coupon: null,
      items: [{ productId: 1, name: "Phone", image: "/p.svg", price: 20, quantity: 1, lineTotal: 20 }]
    });
    renderApp("/orders");
    await userEvent.click(await screen.findByRole("link", { name: /ORD-1/ }));
    expect(await screen.findByTestId("order-detail-id")).toHaveTextContent("ORD-1");
    expect(getOrder).toHaveBeenCalledWith("ORD-1");
  });
});

describe("Order detail page", () => {
  const order = {
    orderId: "ORD-9",
    placedAt,
    subtotal: 100,
    discount: 10,
    total: 90,
    coupon: "SAVE10",
    items: [
      { productId: 1, name: "Phone", image: "/p.svg", price: 40, quantity: 2, lineTotal: 80 },
      { productId: 2, name: "Case", image: "/c.svg", price: 20, quantity: 1, lineTotal: 20 }
    ]
  };

  it("shows all line items, discount and total (AC2)", async () => {
    getOrder.mockResolvedValue(order);
    renderApp("/orders/ORD-9");
    expect(await screen.findByTestId("order-detail-id")).toHaveTextContent("ORD-9");
    expect(screen.getByTestId("order-item-1")).toHaveTextContent("Phone");
    expect(screen.getByTestId("order-item-1")).toHaveTextContent("$40.00 × 2 = $80.00");
    expect(screen.getByTestId("order-item-2")).toHaveTextContent("Case");
    expect(screen.getByTestId("order-detail-subtotal")).toHaveTextContent("$100.00");
    expect(screen.getByTestId("order-detail-discount")).toHaveTextContent("Discount (SAVE10): -$10.00");
    expect(screen.getByTestId("order-detail-total")).toHaveTextContent("Total: $90.00");
  });

  it("hides the discount line when no discount applied", async () => {
    getOrder.mockResolvedValue({ ...order, discount: 0, coupon: null, total: 100 });
    renderApp("/orders/ORD-9");
    await screen.findByTestId("order-detail-id");
    expect(screen.queryByTestId("order-detail-discount")).not.toBeInTheDocument();
  });

  it("shows an error for a missing order", async () => {
    getOrder.mockRejectedValue(new Error("Order not found"));
    renderApp("/orders/ORD-X");
    await waitFor(() => expect(screen.getByTestId("order-detail-error")).toHaveTextContent("Order not found"));
  });
});
