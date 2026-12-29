import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer" data-testid="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="brand" style={{ color: "#fff" }}>
            <img src="/logo.svg" alt="ShopNest logo" className="brand-logo" />
            <span>
              Shop<span className="brand-accent">Nest</span>
            </span>
          </div>
          <p>A demo storefront for practicing unit, API, and UI test automation.</p>
        </div>

        <div>
          <h4>Shop</h4>
          <Link to="/">All Products</Link>
          <Link to="/?category=phones">Phones</Link>
          <Link to="/?category=laptops">Laptops</Link>
          <Link to="/?category=monitors">Monitors</Link>
        </div>

        <div>
          <h4>Company</h4>
          <Link to="/about" data-testid="footer-about">About Us</Link>
          <Link to="/contact" data-testid="footer-contact">Contact</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/wishlist" data-testid="footer-wishlist">Wishlist</Link>
        </div>

        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign up</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>ShopNest &copy; {new Date().getFullYear()}</span>
        <span>
          Built by{" "}
          <a href="https://spurqlabs.com" target="_blank" rel="noreferrer noopener">
            SpurQLabs
          </a>{" "}
          for QA testing practice
        </span>
      </div>
    </footer>
  );
}
