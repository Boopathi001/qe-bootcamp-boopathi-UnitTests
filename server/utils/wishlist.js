import { getProductById } from "../data/products.js";

export function isInWishlist(wishlist, productId) {
  return wishlist.includes(Number(productId));
}

// A wishlist is a list of product ids. Adding a product twice has no effect.
export function addToWishlist(wishlist, productId) {
  const product = Number.isInteger(productId) ? getProductById(productId) : undefined;
  if (!product) {
    throw new Error("Product not found");
  }
  return isInWishlist(wishlist, product.id) ? wishlist : [...wishlist, product.id];
}

export function removeFromWishlist(wishlist, productId) {
  return wishlist.filter((id) => id !== Number(productId));
}
