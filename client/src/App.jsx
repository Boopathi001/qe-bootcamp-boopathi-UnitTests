import { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Contact from "./pages/Contact.jsx";
import About from "./pages/About.jsx";
import Orders from "./pages/Orders.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import Footer from "./components/Footer.jsx";
import ToastHost from "./components/ToastHost.jsx";
import { getUser, clearUser, getSessionId } from "./utils/session.js";
import { getCart } from "./api/client.js";
import { onCartChanged } from "./utils/cartEvents.js";

export default function App() {
  const user = getUser();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [bump, setBump] = useState(false);
  const bumpTimeout = useRef(null);

  const appliedSeq = useRef(0);

  const applyCartCount = (cart, seq = 0) => {
    if (seq < appliedSeq.current) return;
    appliedSeq.current = seq;
    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(count);
    setBump(true);
    clearTimeout(bumpTimeout.current);
    bumpTimeout.current = setTimeout(() => setBump(false), 350);
  };

  useEffect(() => {
    getCart(getSessionId()).then((cart) => applyCartCount(cart, 0)).catch(() => {});
    const unsubscribe = onCartChanged(applyCartCount);
    return () => {
      unsubscribe();
      clearTimeout(bumpTimeout.current);
    };
  }, []);

  const handleLogout = () => {
    clearUser();
    navigate("/login");
  };

  return (
    <div className="app">
      <nav data-testid="navbar">
        <Link to="/" data-testid="nav-home" className="brand">
          <img src="/logo.svg" alt="ShopNest logo" className="brand-logo" />
          <span>
            Shop<span className="brand-accent">Nest</span>
          </span>
        </Link>
        <div className="nav-links">
          <Link to="/" data-testid="nav-home-link">Home</Link>
          <Link to="/contact" data-testid="nav-contact">Contact</Link>
          <Link to="/about" data-testid="nav-about">About Us</Link>
          <Link to="/wishlist" data-testid="nav-wishlist">Wishlist</Link>
          <Link to="/cart" data-testid="nav-cart" className="nav-cart-link">
            <svg className="cart-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 4h2l2.4 12.4a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L21 8H6"
              />
              <circle cx="9" cy="20" r="1.4" fill="currentColor" />
              <circle cx="17" cy="20" r="1.4" fill="currentColor" />
            </svg>
            <span>Cart</span>
            <span
              className={`cart-count${bump ? " bump" : ""}`}
              data-testid="cart-count"
            >
              ({cartCount})
            </span>
          </Link>
          {user ? (
            <>
              <Link to="/orders" data-testid="nav-orders">My Orders</Link>
              <span data-testid="nav-username">{user.username}</span>
              <button data-testid="nav-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/signup" data-testid="nav-signup">Sign up</Link>
              <Link to="/login" data-testid="nav-login" className="nav-cta">Login</Link>
            </>
          )}
        </div>
      </nav>
      <div className="page-body">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/orders" element={<RequireLogin><Orders /></RequireLogin>} />
          <Route path="/orders/:orderId" element={<RequireLogin><OrderDetail /></RequireLogin>} />
        </Routes>
      </div>
      <Footer />
      <ToastHost />
    </div>
  );
}
