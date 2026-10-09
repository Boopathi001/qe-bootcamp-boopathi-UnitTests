import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../api/client.js";
import { formatOrderDate, formatMoney, itemCountLabel } from "../utils/orderFormat.js";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrders()
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div data-testid="orders-page">
      <h2>My Orders</h2>
      {error && <p data-testid="orders-error">{error}</p>}
      {!error && orders === null && <p data-testid="orders-loading">Loading orders...</p>}
      {orders && orders.length === 0 && (
        <p data-testid="orders-empty">You haven't placed any orders yet.</p>
      )}
      {orders && orders.length > 0 && (
        <ul className="order-list" data-testid="orders-list">
          {orders.map((order) => (
            <li key={order.orderId} data-testid={`order-row-${order.orderId}`}>
              <Link to={`/orders/${order.orderId}`} className="order-row-link">
                <strong>{order.orderId}</strong>
                <span>{formatOrderDate(order.placedAt)}</span>
                <span>{itemCountLabel(order.itemCount)}</span>
                <span>{formatMoney(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
