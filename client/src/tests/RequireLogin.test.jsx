import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import RequireLogin from "../components/RequireLogin.jsx";
import { setUser } from "../utils/session.js";

function renderGuarded() {
  return render(
    <MemoryRouter initialEntries={["/orders"]}>
      <Routes>
        <Route path="/login" element={<p data-testid="login-page">Login</p>} />
        <Route path="/orders" element={<RequireLogin><p data-testid="secret">Orders</p></RequireLogin>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("RequireLogin", () => {
  it("redirects guests to /login and hides the children", () => {
    renderGuarded();
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
    expect(screen.queryByTestId("secret")).not.toBeInTheDocument();
  });

  it("renders children when a user is stored", () => {
    setUser({ id: 1, username: "testuser", token: "mock-token-1" });
    renderGuarded();
    expect(screen.getByTestId("secret")).toBeInTheDocument();
    expect(screen.queryByTestId("login-page")).not.toBeInTheDocument();
  });
});
