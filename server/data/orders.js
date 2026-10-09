export const orders = [];

export function saveOrder(order) {
  orders.push(order);
  return order;
}

export function getOrdersByUser(userId) {
  return orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.placedAt - a.placedAt || orders.indexOf(b) - orders.indexOf(a));
}

export function getOrderForUser(userId, orderId) {
  return orders.find((o) => o.userId === userId && o.orderId === orderId);
}

export function clearOrders() {
  orders.length = 0;
}
