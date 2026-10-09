import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/client.js", () => ({
  getCart: vi.fn(() => Promise.resolve({ items: [], total: 0 }))
}));

import App from "../App.jsx";
import { setUser } from "../utils/session.js";

const renderApp = () =>
  render(
    <MemoryRouter initialEntries={["/about"]}>
      <App />
    </MemoryRouter>
  );

describe("navbar My Orders link", () => {
  it("is hidden for guests", () => {
    renderApp();
    expect(screen.queryByTestId("nav-orders")).not.toBeInTheDocument();
  });

  it("is shown when logged in", () => {
    setUser({ id: 1, username: "testuser", token: "mock-token-1" });
    renderApp();
    expect(screen.getByTestId("nav-orders")).toHaveAttribute("href", "/orders");
  });
});
