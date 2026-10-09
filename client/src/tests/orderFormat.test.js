import { describe, it, expect } from "vitest";
import { formatOrderDate, formatMoney, itemCountLabel } from "../utils/orderFormat.js";

describe("formatOrderDate", () => {
  it("formats a timestamp as a readable date", () => {
    expect(formatOrderDate(new Date(2026, 0, 15, 12).getTime())).toBe("Jan 15, 2026");
  });
  it("returns empty string for invalid input", () => {
    expect(formatOrderDate("garbage")).toBe("");
    expect(formatOrderDate(undefined)).toBe("");
  });
});

describe("formatMoney", () => {
  it.each([
    [5, "$5.00"],
    [19.9, "$19.90"],
    ["12.5", "$12.50"],
    [0, "$0.00"],
    [undefined, "$0.00"],
    [null, "$0.00"]
  ])("formats %s as %s", (input, expected) => {
    expect(formatMoney(input)).toBe(expected);
  });
});

describe("itemCountLabel", () => {
  it("pluralises", () => {
    expect(itemCountLabel(1)).toBe("1 item");
    expect(itemCountLabel(0)).toBe("0 items");
    expect(itemCountLabel(3)).toBe("3 items");
  });
});
