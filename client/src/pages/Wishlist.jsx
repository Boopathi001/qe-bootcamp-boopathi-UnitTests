import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWishlist, removeFromWishlist, addToCart } from "../api/client.js";
import { getSessionId } from "../utils/session.js";
import { showToast } from "../utils/toast.js";
import { notifyCartChanged, nextCartSeq } from "../utils/cartEvents.js";

export default function Wishlist() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    getWishlist(getSessionId())
      .then((data) => setItems(data.items))
      .catch((err) => setError(err.message));
  }, []);

  const run = async (productId, action) => {
    setError("");
    setPendingId(productId);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingId(null);
    }
  };

  const remove = async (productId) => {
    const data = await removeFromWishlist(getSessionId(), productId);
    setItems(data.items);
  };

  // The item leaves the wishlist only after the cart has accepted it.
  const moveToCart = async (productId) => {
    const seq = nextCartSeq();
    const cart = await addToCart(getSessionId(), productId, 1);
    notifyCartChanged(cart, seq);
    showToast("Product added to cart!");
    await remove(productId);
  };

  return (
    <div data-testid="wishlist-page">
      <h2>Your Wishlist</h2>
      {error && <p data-testid="wishlist-error">{error}</p>}
      {!error && items === null && <p data-testid="wishlist-loading">Loading wishlist...</p>}
      {items && items.length === 0 && <p data-testid="wishlist-empty">Your wishlist is empty</p>}
      {items && items.length > 0 && (
        <ul className="cart-list" data-testid="wishlist-items">
          {items.map((item) => (
            <li key={item.id} data-testid={`wishlist-item-${item.id}`}>
              <div className="cart-item-info">
                <img src={item.image} alt={item.name} className="cart-item-thumb" />
                <div>
                  <p className="cart-item-name">
                    <Link to={`/product/${item.id}`} data-testid={`wishlist-link-${item.id}`}>{item.name}</Link>
                  </p>
                  <p className="cart-item-meta">${item.price}</p>
                </div>
              </div>
              <div className="wishlist-actions">
                <button
                  className="wishlist-move"
                  data-testid={`wishlist-move-${item.id}`}
                  disabled={pendingId !== null}
                  onClick={() => run(item.id, () => moveToCart(item.id))}
                >
                  Move to cart
                </button>
                <button
                  data-testid={`wishlist-remove-${item.id}`}
                  disabled={pendingId !== null}
                  onClick={() => run(item.id, () => remove(item.id))}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to="/" className="btn-back-shopping" data-testid="wishlist-continue">Continue shopping</Link>
    </div>
  );
}
