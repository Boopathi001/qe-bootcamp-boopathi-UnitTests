export function showToast(message) {
  window.dispatchEvent(new CustomEvent("shopnest:toast", { detail: { message } }));
}
