import { describe, it, expect } from "vitest";
import { MAX_STARS, formatRating, reviewCountLabel, starFills } from "../../utils/rating.js";

describe("MAX_STARS", () => {
  it("is five", () => {
    expect(MAX_STARS).toBe(5);
  });
});

describe("formatRating boundaries", () => {
  it.each([
    [5, "5.0"],
    [1, "1.0"],
    [4.04, "4.0"],
    [4.96, "5.0"]
  ])("formats %s as %s", (input, expected) => {
    expect(formatRating(input)).toBe(expected);
  });

  it("returns NaN text for non-numeric input", () => {
    expect(formatRating("abc")).toBe("NaN");
    expect(formatRating(undefined)).toBe("NaN");
  });

  it("treats null and empty string as zero", () => {
    expect(formatRating(null)).toBe("0.0");
    expect(formatRating("")).toBe("0.0");
  });
});

describe("reviewCountLabel boundaries", () => {
  it("uses singular only for exactly one", () => {
    expect(reviewCountLabel(1)).toBe("1 review");
    expect(reviewCountLabel(2)).toBe("2 reviews");
    expect(reviewCountLabel(-1)).toBe("-1 reviews");
  });
});

describe("starFills edge cases", () => {
  it("returns MAX_STARS entries by default", () => {
    expect(starFills(2.5)).toHaveLength(MAX_STARS);
  });

  it("fills a half star", () => {
    expect(starFills(2.5)).toEqual([1, 1, 0.5, 0, 0]);
  });

  it("clamps negative averages to empty stars", () => {
    expect(starFills(-3)).toEqual([0, 0, 0, 0, 0]);
  });

  it("rounds fractions to one decimal", () => {
    expect(starFills(0.04)[0]).toBe(0);
    expect(starFills(0.96)[0]).toBe(1);
    expect(starFills(4.56)[4]).toBe(0.6);
  });

  it("returns an empty list when max is zero", () => {
    expect(starFills(3, 0)).toEqual([]);
  });

  it("propagates NaN for non-numeric averages", () => {
    expect(starFills(NaN).every(Number.isNaN)).toBe(true);
  });
});
