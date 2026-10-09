import { useEffect, useRef, useState } from "react";

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  useEffect(() => {
    const handler = (e) => {
      const id = ++idRef.current;
      setToasts((current) => [...current, { id, message: e.detail.message }]);
      setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 1200);
    };
    window.addEventListener("shopnest:toast", handler);
    return () => window.removeEventListener("shopnest:toast", handler);
  }, []);

  return (
    <div className="toast-host" data-testid="toast-host">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast" data-testid="toast">
          {toast.message}
        </div>
      ))}
    </div>
  );
}
