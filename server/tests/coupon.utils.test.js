import { describe, it, expect } from "vitest";
import { applyDiscount, COUPONS } from "../utils/cart.js";

describe("applyDiscount", () => {
  it("AC1: SAVE10 takes 10% off 799 -> 719.1", () => {
    expect(applyDiscount(799, "SAVE10")).toBe(719.1);
  });

  it("AC2: SAVE20 takes 20% off 799 -> 639.2", () => {
    expect(applyDiscount(799, "SAVE20")).toBe(639.2);
  });

  it("AC3: is case-insensitive", () => {
    expect(applyDiscount(799, "save10")).toBe(applyDiscount(799, "SAVE10"));
    expect(applyDiscount(799, "Save20")).toBe(639.2);
  });

  it("tolerates surrounding whitespace", () => {
    expect(applyDiscount(799, "  SAVE10 ")).toBe(719.1);
  });

  it.each([undefined, null, "", "   "])("applies no discount for blank coupon %j", (coupon) => {
    expect(applyDiscount(799, coupon)).toBe(799);
  });

  it.each(["BADCODE", "SAVE15", "SAVE10SAVE20", "SAVE 10", "constructor", "__proto__"])(
    "AC4: rejects unknown code %j",
    (coupon) => {
      expect(() => applyDiscount(799, coupon)).toThrow("Invalid coupon code");
    }
  );

  it.each([10, {}, ["SAVE10"], true])("rejects non-string coupon %j", (coupon) => {
    expect(() => applyDiscount(799, coupon)).toThrow("Invalid coupon code");
  });

  it("rounds the total to 2 decimal places", () => {
    expect(applyDiscount(33.33, "SAVE10")).toBe(30);
    expect(applyDiscount(0.07, "SAVE20")).toBe(0.06);
  });

  it("handles a zero total", () => {
    expect(applyDiscount(0, "SAVE10")).toBe(0);
  });

  it("exposes only the documented coupon rates", () => {
    expect(COUPONS).toEqual({ SAVE10: 0.1, SAVE20: 0.2 });
  });
});
