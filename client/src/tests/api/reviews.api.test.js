import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getReviews, submitReview, getProduct } from "../../api/client.js";

const mockFetch = (body, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });

beforeEach(() => vi.stubGlobal("fetch", mockFetch({})));
afterEach(() => vi.unstubAllGlobals());

describe("getReviews", () => {
  it("GETs the product's reviews", async () => {
    const payload = { reviews: [], averageRating: 0, reviewCount: 0 };
    vi.stubGlobal("fetch", mockFetch(payload));
    await expect(getReviews(3)).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledWith("/api/products/3/reviews", expect.any(Object));
  });
});

describe("submitReview", () => {
  it("POSTs rating and text with the bearer token and keeps JSON content type", async () => {
    vi.stubGlobal("fetch", mockFetch({ review: { id: "3-1" } }));
    await submitReview(3, { rating: 5, text: "Great" }, "mock-token-1");
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/products/3/reviews");
    expect(opts.method).toBe("POST");
    expect(opts.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer mock-token-1"
    });
    expect(JSON.parse(opts.body)).toEqual({ rating: 5, text: "Great" });
  });

  it("throws the server's error message on failure", async () => {
    vi.stubGlobal("fetch", mockFetch({ error: "Please log in to leave a review" }, false));
    await expect(submitReview(3, { rating: 5 }, "bad")).rejects.toThrow("Please log in to leave a review");
  });
});

describe("request header merging", () => {
  it("still sends the JSON content type for plain calls", async () => {
    await getProduct(1);
    expect(fetch.mock.calls[0][1].headers).toEqual({ "Content-Type": "application/json" });
  });
});
