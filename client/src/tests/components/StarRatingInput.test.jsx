import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StarRatingInput from "../../components/StarRatingInput.jsx";

describe("StarRatingInput", () => {
  it("renders five selectable stars", () => {
    render(<StarRatingInput value={0} onChange={() => {}} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
  });

  it("reports the clicked rating", async () => {
    const onChange = vi.fn();
    render(<StarRatingInput value={0} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "4 stars" }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("marks only the current value as checked", () => {
    render(<StarRatingInput value={3} onChange={() => {}} />);
    expect(screen.getByRole("radio", { name: "3 stars" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "5 stars" })).not.toBeChecked();
  });

  it("uses singular label for one star", () => {
    render(<StarRatingInput value={0} onChange={() => {}} />);
    expect(screen.getByRole("radio", { name: "1 star" })).toBeInTheDocument();
  });

  it("ignores clicks when disabled", async () => {
    const onChange = vi.fn();
    render(<StarRatingInput value={0} onChange={onChange} disabled />);
    await userEvent.click(screen.getByTestId("star-5"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
