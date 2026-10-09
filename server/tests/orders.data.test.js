import { describe, it, expect, beforeEach, vi } from "vitest";
import { orders, saveOrder, getOrdersByUser, getOrderForUser, clearOrders } from "../data/orders.js";
import { requireAuth, getUserIdFromAuthHeader } from "../utils/auth.js";

const mk = (orderId, userId, placedAt) => ({ orderId, userId, placedAt, items: [], subtotal: 0, discount: 0, total: 0, coupon: null });

beforeEach(() => clearOrders());

describe("orders data store", () => {
  it("saveOrder stores and returns the order", () => {
    const o = mk("A", 1, 1);
    expect(saveOrder(o)).toBe(o);
    expect(orders).toHaveLength(1);
  });

  it("getOrdersByUser sorts newest first", () => {
    saveOrder(mk("old", 1, 100));
    saveOrder(mk("new", 1, 300));
    saveOrder(mk("mid", 1, 200));
    expect(getOrdersByUser(1).map((o) => o.orderId)).toEqual(["new", "mid", "old"]);
  });

  it("breaks placedAt ties by insertion order, latest first", () => {
    saveOrder(mk("first", 1, 500));
    saveOrder(mk("second", 1, 500));
    saveOrder(mk("third", 1, 500));
    expect(getOrdersByUser(1).map((o) => o.orderId)).toEqual(["third", "second", "first"]);
  });

  it("getOrdersByUser only returns the given user's orders", () => {
    saveOrder(mk("u1", 1, 1));
    saveOrder(mk("u2", 2, 2));
    expect(getOrdersByUser(1).map((o) => o.orderId)).toEqual(["u1"]);
    expect(getOrdersByUser(3)).toEqual([]);
  });

  it("getOrderForUser enforces ownership", () => {
    saveOrder(mk("u1", 1, 1));
    expect(getOrderForUser(1, "u1")).toMatchObject({ orderId: "u1" });
    expect(getOrderForUser(2, "u1")).toBeUndefined();
    expect(getOrderForUser(1, "missing")).toBeUndefined();
  });

  it("clearOrders empties the store in place", () => {
    saveOrder(mk("A", 1, 1));
    clearOrders();
    expect(orders).toHaveLength(0);
  });
});

describe("getUserIdFromAuthHeader edge cases", () => {
  it("tolerates surrounding whitespace", () => {
    expect(getUserIdFromAuthHeader("  Bearer mock-token-1  ")).toBe(1);
  });

  it.each(["bearer mock-token-1", "Basic mock-token-1", "Bearer  mock-token-1", "Bearer mock-token-", "Bearer mock-token--1", "Bearer mock-token-0"])(
    "rejects %s",
    (header) => {
      expect(getUserIdFromAuthHeader(header)).toBeNull();
    }
  );
});

describe("requireAuth middleware", () => {
  const makeRes = () => {
    const res = {};
    res.status = vi.fn(() => res);
    res.json = vi.fn(() => res);
    return res;
  };

  it("responds 401 and does not call next without a valid token", () => {
    const res = makeRes();
    const next = vi.fn();
    requireAuth({ headers: {} }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Authentication required" });
    expect(next).not.toHaveBeenCalled();
  });

  it("sets req.userId and calls next for a valid token", () => {
    const req = { headers: { authorization: "Bearer mock-token-2" } };
    const res = makeRes();
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(req.userId).toBe(2);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});
