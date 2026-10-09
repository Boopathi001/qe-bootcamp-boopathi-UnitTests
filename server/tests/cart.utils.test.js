import { describe, it, expect } from "vitest";
import { addToCart, removeFromCart, updateQuantity, calculateTotal, applyDiscount } from "../utils/cart.js";

describe("addToCart", () => {
  it("adds a new product with default quantity 1", () => {
    expect(addToCart([], 1)).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it("increments quantity of an existing product", () => {
    const cart = [{ productId: 1, quantity: 2 }];
    addToCart(cart, 1, 3);
    expect(cart).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it("accepts the smallest valid quantity (1)", () => {
    expect(addToCart([], 2, 1)[0].quantity).toBe(1);
  });

  it.each([0, -1])("rejects quantity %i", (q) => {
    expect(() => addToCart([], 1, q)).toThrow("Quantity must be greater than zero");
  });

  it("rejects an unknown product and leaves the cart untouched", () => {
    const cart = [];
    expect(() => addToCart(cart, 9999)).toThrow("Product not found");
    expect(cart).toEqual([]);
  });
});

describe("removeFromCart", () => {
  it("removes only the matching product", () => {
    const cart = [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 1 }];
    expect(removeFromCart(cart, 1)).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it("returns an empty array for an empty cart", () => {
    expect(removeFromCart([], 1)).toEqual([]);
  });

  it("is a no-op when the product is not in the cart", () => {
    const cart = [{ productId: 1, quantity: 1 }];
    expect(removeFromCart(cart, 5)).toEqual(cart);
  });
});

describe("updateQuantity", () => {
  it("sets the quantity of an existing item", () => {
    expect(updateQuantity([{ productId: 1, quantity: 1 }], 1, 4)).toEqual([{ productId: 1, quantity: 4 }]);
  });

  it.each([0, -3])("removes the item when quantity is %i", (q) => {
    expect(updateQuantity([{ productId: 1, quantity: 1 }], 1, q)).toEqual([]);
  });

  it("leaves the cart unchanged when the product is absent", () => {
    expect(updateQuantity([{ productId: 1, quantity: 1 }], 2, 5)).toEqual([{ productId: 1, quantity: 1 }]);
  });
});

describe("calculateTotal", () => {
  it("returns 0 for an empty cart", () => {
    expect(calculateTotal([])).toBe(0);
  });

  it("sums price * quantity across items", () => {
    expect(calculateTotal([{ productId: 1, quantity: 2 }, { productId: 3, quantity: 1 }])).toBe(799 * 2 + 299);
  });

  it("ignores items whose product no longer exists", () => {
    expect(calculateTotal([{ productId: 9999, quantity: 3 }, { productId: 1, quantity: 1 }])).toBe(799);
  });
});

describe("applyDiscount (additional edge cases)", () => {
  it("returns the total unchanged for an undefined coupon", () => {
    expect(applyDiscount(100)).toBe(100);
  });

  it("handles a very long invalid coupon string", () => {
    expect(() => applyDiscount(100, "A".repeat(10000))).toThrow("Invalid coupon code");
  });

  it("discounts a decimal total and rounds to 2 places", () => {
    expect(applyDiscount(19.99, "SAVE20")).toBe(15.99);
  });
});
