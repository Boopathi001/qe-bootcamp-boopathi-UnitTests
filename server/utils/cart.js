import { getProductById } from "../data/products.js";

export function addToCart(cart, productId, quantity = 1) {
  if (quantity <= 0) {
    throw new Error("Quantity must be greater than zero");
  }
  const product = getProductById(productId);
  if (!product) {
    throw new Error("Product not found");
  }

  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }
  return cart;
}

export function removeFromCart(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

export function updateQuantity(cart, productId, quantity) {
  if (quantity <= 0) {
    return removeFromCart(cart, productId);
  }
  const item = cart.find((i) => i.productId === productId);
  if (item) {
    item.quantity = quantity;
  }
  return cart;
}

export function calculateTotal(cart) {
  return cart.reduce((total, item) => {
    const product = getProductById(item.productId);
    if (!product) return total;
    return total + product.price * item.quantity;
  }, 0);
}

export const COUPONS = { SAVE10: 0.1, SAVE20: 0.2 };

export function applyDiscount(total, coupon) {
  if (coupon === undefined || coupon === null) return total;
  if (typeof coupon !== "string") {
    throw new Error("Invalid coupon code");
  }
  const code = coupon.trim().toUpperCase();
  if (!code) return total;
  const rate = COUPONS[code];
  if (!rate) {
    throw new Error("Invalid coupon code");
  }
  return Number((total - total * rate).toFixed(2));
}
