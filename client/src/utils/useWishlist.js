import { useEffect, useRef, useState } from "react";
import { getWishlist, addToWishlist, removeFromWishlist } from "../api/client.js";
import { getSessionId } from "./session.js";
import { showToast } from "./toast.js";

export function useWishlist() {
  const [ids, setIds] = useState([]);
  // A slow initial load must not overwrite the result of a later toggle.
  const changed = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getWishlist(getSessionId());
        if (!changed.current) setIds(data.items.map((p) => p.id));
      } catch {
        // The toggles stay in their "not saved" state.
      }
    };
    load();
  }, []);

  const isSaved = (productId) => ids.includes(productId);

  const toggle = async (productId) => {
    const saved = isSaved(productId);
    try {
      const update = saved ? removeFromWishlist : addToWishlist;
      const data = await update(getSessionId(), productId);
      changed.current = true;
      setIds(data.items.map((p) => p.id));
      if (!saved) showToast("Added to wishlist!");
    } catch {
      showToast("Could not update wishlist");
    }
  };

  return { isSaved, toggle };
}
