import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getProducts, getProduct, getReviews, submitReview, login, signup, getCart, addToCart, removeFromCart, checkout
} from "../../api/client.js";

const mockFetch = (body, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });

beforeEach(() => vi.stubGlobal("fetch", mockFetch({})));
afterEach(() => vi.unstubAllGlobals());

describe("request URL building", () => {
  it("getProducts omits the query string without a category", async () => {
    await getProducts();
    expect(fetch.mock.calls[0][0]).toBe("/api/products");
  });

  it("getProducts adds the category filter", async () => {
    await getProducts("phones");
    expect(fetch.mock.calls[0][0]).toBe("/api/products?category=phones");
  });

  it("getProduct and getReviews use the product id in the path", async () => {
    await getProduct(7);
    await getReviews("7");
    expect(fetch.mock.calls[0][0]).toBe("/api/products/7");
    expect(fetch.mock.calls[1][0]).toBe("/api/products/7/reviews");
  });
});

describe("getReviews", () => {
  it("does not set an Authorization header", async () => {
    await getReviews(1);
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("falls back to 'Request failed' when the error body has no message", async () => {
    vi.stubGlobal("fetch", mockFetch({}, false));
    await expect(getReviews(1)).rejects.toThrow("Request failed");
  });
});

describe("submitReview", () => {
  it("sends text as undefined-safe JSON when omitted", async () => {
    await submitReview(2, { rating: 4 }, "t");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ rating: 4 });
  });

  it("surfaces a validation error from the server", async () => {
    vi.stubGlobal("fetch", mockFetch({ error: "Rating must be a whole number between 1 and 5" }, false));
    await expect(submitReview(2, { rating: 9 }, "t")).rejects.toThrow(/Rating must be/);
  });

  it("rejects when the network call fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(submitReview(2, { rating: 4 }, "t")).rejects.toThrow("offline");
  });
});

describe("other endpoints keep working after the header change", () => {
  it.each([
    ["login", () => login("u", "p"), "/api/auth/login", { username: "u", password: "p" }],
    ["signup", () => signup("u", "p"), "/api/auth/signup", { username: "u", password: "p" }],
    ["addToCart", () => addToCart("s1", 3), "/api/cart/s1/add", { productId: 3, quantity: 1 }],
    ["removeFromCart", () => removeFromCart("s1", 3), "/api/cart/s1/remove", { productId: 3 }],
    ["checkout", () => checkout("s1", "SAVE10"), "/api/cart/s1/checkout", { coupon: "SAVE10" }]
  ])("%s POSTs JSON to the right URL", async (_n, call, url, body) => {
    await call();
    const [calledUrl, opts] = fetch.mock.calls[0];
    expect(calledUrl).toBe(url);
    expect(opts.method).toBe("POST");
    expect(opts.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(opts.body)).toEqual(body);
  });

  it("getCart GETs the session cart", async () => {
    await getCart("s1");
    expect(fetch.mock.calls[0][0]).toBe("/api/cart/s1");
  });
});
