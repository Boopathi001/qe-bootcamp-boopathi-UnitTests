import { describe, it, expect } from "vitest";
import { formatRating, reviewCountLabel, starFills } from "../../utils/rating.js";

describe("formatRating", () => {
  it("always shows one decimal", () => {
    expect(formatRating(4)).toBe("4.0");
    expect(formatRating(4.25)).toBe("4.3");
  });
});

describe("reviewCountLabel", () => {
  it("pluralises correctly", () => {
    expect(reviewCountLabel(1)).toBe("1 review");
    expect(reviewCountLabel(0)).toBe("0 reviews");
    expect(reviewCountLabel(12)).toBe("12 reviews");
  });
});

describe("starFills", () => {
  it("fills whole stars", () => {
    expect(starFills(3)).toEqual([1, 1, 1, 0, 0]);
  });
  it("partially fills the boundary star", () => {
    expect(starFills(4.3)).toEqual([1, 1, 1, 1, 0.3]);
  });
  it("clamps out-of-range values", () => {
    expect(starFills(0)).toEqual([0, 0, 0, 0, 0]);
    expect(starFills(9)).toEqual([1, 1, 1, 1, 1]);
  });
});

describe("rating edge cases", () => {
  it("formatRating accepts numeric strings and zero", () => {
    expect(formatRating("4")).toBe("4.0");
    expect(formatRating(0)).toBe("0.0");
  });

  it("reviewCountLabel pluralises zero", () => {
    expect(reviewCountLabel(0)).toBe("0 reviews");
  });

  it("starFills honours a custom max and an exact total", () => {
    expect(starFills(3, 3)).toEqual([1, 1, 1]);
    expect(starFills(0)).toEqual([0, 0, 0, 0, 0]);
    expect(starFills(5)).toEqual([1, 1, 1, 1, 1]);
  });
});
