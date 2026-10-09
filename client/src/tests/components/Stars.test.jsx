import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import Stars from "../../components/Stars.jsx";

const fills = (container) =>
  [...container.querySelectorAll(".star")].map((s) => s.style.getPropertyValue("--fill"));

describe("Stars", () => {
  it("renders five stars and is hidden from assistive tech", () => {
    const { container } = render(<Stars value={3} />);
    expect(container.querySelectorAll(".star")).toHaveLength(5);
    expect(container.querySelector(".stars")).toHaveAttribute("aria-hidden", "true");
  });

  it("sets the --fill percentage per star", () => {
    const { container } = render(<Stars value={3.5} />);
    expect(fills(container)).toEqual(["100%", "100%", "100%", "50%", "0%"]);
  });

  it("renders all empty stars for zero", () => {
    const { container } = render(<Stars value={0} />);
    expect(fills(container)).toEqual(["0%", "0%", "0%", "0%", "0%"]);
  });

  it("renders all full stars for a perfect score and clamps above max", () => {
    const { container } = render(<Stars value={7} />);
    expect(fills(container)).toEqual(["100%", "100%", "100%", "100%", "100%"]);
  });
});
