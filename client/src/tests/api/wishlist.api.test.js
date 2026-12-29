import { describe, it, expect, vi, afterEach } from "vitest";
import { getWishlist, addToWishlist, removeFromWishlist } from "../../api/client.js";

const reply = (body, ok = true) => {
  global.fetch = vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));
};

describe("wishlist api client", () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it("getWishlist requests the session wishlist", async () => {
    reply({ items: [] });
    await expect(getWishlist("s1")).resolves.toEqual({ items: [] });
    expect(global.fetch.mock.calls[0][0]).toBe("/api/wishlist/s1");
  });

  it.each([["add", addToWishlist], ["remove", removeFromWishlist]])(
    "posts the product id to the wishlist %s endpoint",
    async (action, call) => {
      reply({ items: [] });
      await call("s1", 3);
      const [url, options] = global.fetch.mock.calls[0];
      expect(url).toBe(`/api/wishlist/s1/${action}`);
      expect(options.method).toBe("POST");
      expect(JSON.parse(options.body)).toEqual({ productId: 3 });
    }
  );

  it("addToWishlist rejects with the server error message", async () => {
    reply({ error: "Product not found" }, false);
    await expect(addToWishlist("s1", 9999)).rejects.toThrow("Product not found");
  });
});
