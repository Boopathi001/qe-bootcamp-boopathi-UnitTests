import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart, removeFromCart } from "../api/client.js";
import { getSessionId } from "../utils/session.js";
import { notifyCartChanged, nextCartSeq } from "../utils/cartEvents.js";

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const navigate = useNavigate();

  const load = () => getCart(getSessionId()).then(setCart);

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (productId) => {
    const seq = nextCartSeq();
    const updated = await removeFromCart(getSessionId(), productId);
    setCart(updated);
    notifyCartChanged(updated, seq);
  };

  return (
    <div data-testid="cart-page">
      <h2>Your Cart</h2>
      {cart.items.length === 0 ? (
        <p data-testid="cart-empty">Cart is empty</p>
      ) : (
        <ul className="cart-list" data-testid="cart-items">
          {cart.items.map((item) => (
            <li key={item.productId} data-testid={`cart-item-${item.productId}`}>
              <div className="cart-item-info">
                <img src={item.image} alt={item.name} className="cart-item-thumb" />
                <div>
                  <p className="cart-item-name">{item.name}</p>
                  <p className="cart-item-meta">
                    ${item.price} &times; {item.quantity} = <strong>${item.lineTotal}</strong>
                  </p>
                </div>
              </div>
              <button data-testid={`cart-remove-${item.productId}`} onClick={() => handleRemove(item.productId)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p data-testid="cart-total">Total: ${cart.total}</p>
      <Link to="/" className="btn-back-shopping">Continue shopping</Link>
      <button
        data-testid="cart-checkout"
        disabled={cart.items.length === 0}
        onClick={() => navigate("/checkout")}
      >
        Checkout
      </button>
    </div>
  );
}
