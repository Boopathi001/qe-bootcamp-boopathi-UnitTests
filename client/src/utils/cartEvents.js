let requestSeq = 0;

export function nextCartSeq() {
  return ++requestSeq;
}

export function notifyCartChanged(cart, seq) {
  window.dispatchEvent(new CustomEvent("shopnest:cart-changed", { detail: { cart, seq } }));
}

export function onCartChanged(handler) {
  const listener = (e) => handler(e.detail.cart, e.detail.seq);
  window.addEventListener("shopnest:cart-changed", listener);
  return () => window.removeEventListener("shopnest:cart-changed", listener);
}
