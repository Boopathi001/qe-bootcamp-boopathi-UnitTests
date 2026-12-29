import { describe, it, expect } from "vitest";
import { addToWishlist, removeFromWishlist, isInWishlist } from "../utils/wishlist.js";

describe("wishlist utils", () => {
  it("adds a known product without mutating the input", () => {
    const list = [];
    expect(addToWishlist(list, 1)).toEqual([1]);
    expect(list).toEqual([]);
  });

  it("ignores a product that is already saved (AC8)", () => {
    expect(addToWishlist([1], 1)).toEqual([1]);
  });

  it("throws for an unknown product id (AC9)", () => {
    expect(() => addToWishlist([1], 9999)).toThrow("Product not found");
  });

  it.each([['"1"', "1"], ["1.5", 1.5], ["NaN", NaN], ["null", null], ["undefined", undefined]])(
    "rejects the non-integer product id %s",
    (_label, id) => {
      expect(() => addToWishlist([], id)).toThrow("Product not found");
    }
  );

  it("removes a saved product", () => {
    expect(removeFromWishlist([1, 3], 1)).toEqual([3]);
  });

  it("leaves the list unchanged when removing a non-member (AC10)", () => {
    expect(removeFromWishlist([1], 3)).toEqual([1]);
  });

  it("removes using a numeric string id", () => {
    expect(removeFromWishlist([1], "1")).toEqual([]);
  });

  it.each([[1, true], ["1", true], [3, false]])("isInWishlist for %j in [1] is %s", (id, expected) => {
    expect(isInWishlist([1], id)).toBe(expected);
  });
});
