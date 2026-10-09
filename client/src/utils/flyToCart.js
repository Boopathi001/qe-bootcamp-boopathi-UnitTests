export function flyToCart(sourceEl) {
  const cartEl = document.querySelector('[data-testid="nav-cart"]');
  if (!sourceEl || !cartEl) return;

  const sourceRect = sourceEl.getBoundingClientRect();
  const cartRect = cartEl.getBoundingClientRect();

  const flyer = document.createElement("div");
  flyer.className = "fly-to-cart";
  document.body.appendChild(flyer);

  const startX = sourceRect.left + sourceRect.width / 2 - 10;
  const startY = sourceRect.top + sourceRect.height / 2 - 10;
  const deltaX = cartRect.left + cartRect.width / 2 - (startX + 10);
  const deltaY = cartRect.top + cartRect.height / 2 - (startY + 10);

  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;

  requestAnimationFrame(() => {
    flyer.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.2)`;
    flyer.style.opacity = "0.15";
  });

  flyer.addEventListener("transitionend", () => flyer.remove());
  setTimeout(() => flyer.remove(), 900);
}
