import { describe, it, expect, vi, afterEach } from "vitest";
import { checkout } from "../api/client.js";

const mockFetch = (status, body) =>
  vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe("api.checkout (mocked fetch)", () => {
  it("POSTs the coupon to the session checkout endpoint", async () => {
    const fetchMock = mockFetch(200, { total: 719.1 });
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkout("sess-1", "SAVE10");

    expect(result).toEqual({ total: 719.1 });
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/cart/sess-1/checkout");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toEqual({ coupon: "SAVE10" });
  });

  it("omits the coupon from the payload when none is given", async () => {
    const fetchMock = mockFetch(200, { total: 799 });
    vi.stubGlobal("fetch", fetchMock);
    await checkout("sess-1");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({});
  });

  it("rejects with the server's message on 400 Invalid coupon code", async () => {
    vi.stubGlobal("fetch", mockFetch(400, { error: "Invalid coupon code" }));
    await expect(checkout("sess-1", "BADCODE")).rejects.toThrow("Invalid coupon code");
  });

  it("falls back to a generic message when the error body has none", async () => {
    vi.stubGlobal("fetch", mockFetch(500, {}));
    await expect(checkout("sess-1", "SAVE10")).rejects.toThrow("Request failed");
  });
});
