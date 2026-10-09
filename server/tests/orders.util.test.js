import { describe, it, expect } from "vitest";
import { buildOrder, toOrderSummary } from "../utils/orders.js";
import { getUserIdFromAuthHeader } from "../utils/auth.js";

describe("buildOrder", () => {
  const items = [{ productId: 1, quantity: 2, price: 50, lineTotal: 100 }];

  it("computes the discount as subtotal - total", () => {
    const o = buildOrder({ orderId: "ORD-1", userId: 1, items, subtotal: 100, total: 90, coupon: "SAVE10", placedAt: 5 });
    expect(o).toEqual({ orderId: "ORD-1", userId: 1, items, subtotal: 100, discount: 10, total: 90, coupon: "SAVE10", placedAt: 5 });
  });

  it("has zero discount and null coupon when none applied", () => {
    const o = buildOrder({ orderId: "ORD-2", userId: 1, items, subtotal: 100, total: 100 });
    expect(o.discount).toBe(0);
    expect(o.coupon).toBeNull();
  });

  it("avoids floating point noise in discount", () => {
    expect(buildOrder({ orderId: "x", userId: 1, items, subtotal: 0.3, total: 0.1 }).discount).toBe(0.2);
  });

  it("defaults placedAt to now", () => {
    const before = Date.now();
    expect(buildOrder({ orderId: "x", userId: 1, items, subtotal: 1, total: 1 }).placedAt).toBeGreaterThanOrEqual(before);
  });
});

describe("toOrderSummary", () => {
  it("sums item quantities and exposes only list fields", () => {
    const order = { orderId: "ORD-1", userId: 1, placedAt: 9, total: 42, items: [{ quantity: 2 }, { quantity: 3 }] };
    expect(toOrderSummary(order)).toEqual({ orderId: "ORD-1", placedAt: 9, itemCount: 5, total: 42 });
  });
});

describe("getUserIdFromAuthHeader", () => {
  it("resolves a valid bearer token", () => {
    expect(getUserIdFromAuthHeader("Bearer mock-token-1")).toBe(1);
    expect(getUserIdFromAuthHeader("Bearer mock-token-2")).toBe(2);
  });

  it.each([undefined, null, "", "mock-token-1", "Bearer abc", "Bearer mock-token-999", "Bearer mock-token-1x", 42])(
    "returns null for %s",
    (header) => {
      expect(getUserIdFromAuthHeader(header)).toBeNull();
    }
  );
});
