import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";

vi.mock("../../api/client.js", () => ({
  getWishlist: vi.fn(),
  addToWishlist: vi.fn(),
  removeFromWishlist: vi.fn()
}));

import { getWishlist, addToWishlist, removeFromWishlist } from "../../api/client.js";
import { useWishlist } from "../../utils/useWishlist.js";

const items = (...ids) => ({ items: ids.map((id) => ({ id })) });
let toasts;
const onToast = (e) => toasts.push(e.detail.message);

describe("useWishlist", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getWishlist.mockResolvedValue(items());
    toasts = [];
    window.addEventListener("shopnest:toast", onToast);
  });
  afterEach(() => window.removeEventListener("shopnest:toast", onToast));

  it("loads the saved product ids on mount", async () => {
    getWishlist.mockResolvedValue(items(1));
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.isSaved(1)).toBe(true));
    expect(result.current.isSaved(3)).toBe(false);
  });

  it("treats every product as unsaved when loading fails", async () => {
    getWishlist.mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useWishlist());
    await act(async () => {});
    expect(result.current.isSaved(1)).toBe(false);
  });

  it("toggle adds an unsaved product and announces it (AC1)", async () => {
    addToWishlist.mockResolvedValue(items(1));
    const { result } = renderHook(() => useWishlist());
    await act(() => result.current.toggle(1));
    expect(addToWishlist).toHaveBeenCalledWith(expect.any(String), 1);
    expect(result.current.isSaved(1)).toBe(true);
    expect(toasts).toEqual(["Added to wishlist!"]);
  });

  it("toggle removes a saved product without a toast (AC2)", async () => {
    getWishlist.mockResolvedValue(items(1));
    removeFromWishlist.mockResolvedValue(items());
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.isSaved(1)).toBe(true));
    await act(() => result.current.toggle(1));
    expect(removeFromWishlist).toHaveBeenCalledWith(expect.any(String), 1);
    expect(result.current.isSaved(1)).toBe(false);
    expect(toasts).toEqual([]);
  });

  it("toggle keeps the state and shows an error toast when the request fails", async () => {
    addToWishlist.mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useWishlist());
    await act(() => result.current.toggle(1));
    expect(result.current.isSaved(1)).toBe(false);
    expect(toasts).toEqual(["Could not update wishlist"]);
  });

  it("ignores a slow initial load that resolves after a toggle", async () => {
    let finishLoad;
    getWishlist.mockReturnValue(new Promise((resolve) => (finishLoad = resolve)));
    addToWishlist.mockResolvedValue(items(1));
    const { result } = renderHook(() => useWishlist());
    await act(() => result.current.toggle(1));
    await act(async () => finishLoad(items()));
    expect(result.current.isSaved(1)).toBe(true);
  });
});
