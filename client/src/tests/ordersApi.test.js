import { describe, it, expect, vi, beforeEach } from "vitest";
import { getOrders, getOrder, checkout } from "../api/client.js";
import { setUser } from "../utils/session.js";

const ok = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

beforeEach(() => {
  global.fetch = vi.fn(() => ok({ orders: [] }));
});

describe("orders API client", () => {
  it("sends the bearer token when logged in", async () => {
    setUser({ id: 1, username: "testuser", token: "mock-token-1" });
    await getOrders();
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/orders");
    expect(opts.headers.Authorization).toBe("Bearer mock-token-1");
  });

  it("omits Authorization for guests", async () => {
    await getOrders();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("encodes the order id in the detail URL", async () => {
    await getOrder("ORD-1/2");
    expect(fetch.mock.calls[0][0]).toBe("/api/orders/ORD-1%2F2");
  });

  it("attaches the token to checkout so the order is saved", async () => {
    setUser({ id: 2, username: "demo", token: "mock-token-2" });
    await checkout("sess", "SAVE10");
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/cart/sess/checkout");
    expect(opts.method).toBe("POST");
    expect(opts.headers.Authorization).toBe("Bearer mock-token-2");
    expect(JSON.parse(opts.body)).toEqual({ coupon: "SAVE10" });
  });

  it("throws the server error message on failure", async () => {
    fetch.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: "Order not found" }) });
    await expect(getOrder("x")).rejects.toThrow("Order not found");
  });
});
