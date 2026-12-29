import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProducts, addToCart } from "../api/client.js";
import { getSessionId } from "../utils/session.js";
import { showToast } from "../utils/toast.js";
import { flyToCart } from "../utils/flyToCart.js";
import RatingBadge from "../components/RatingBadge.jsx";
import { useWishlist } from "../utils/useWishlist.js";
import { notifyCartChanged, nextCartSeq } from "../utils/cartEvents.js";

const CATEGORIES = [
  { key: "", label: "All Products" },
  { key: "phones", label: "Phones" },
  { key: "laptops", label: "Laptops" },
  { key: "monitors", label: "Monitors" }
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const wishlist = useWishlist();

  useEffect(() => {
    getProducts(category).then(setProducts).catch(() => setProducts([]));
  }, [category]);

  const handleAdd = async (productId, e) => {
    const seq = nextCartSeq();
    const card = e.currentTarget.closest(".product-card");
    const flySource = card?.querySelector("img") || e.currentTarget;
    const cart = await addToCart(getSessionId(), productId, 1);
    showToast("Product added to cart!");
    flyToCart(flySource);
    notifyCartChanged(cart, seq);
  };

  return (
    <div data-testid="home-page">
      <section className="hero">
        <h1>Everything you need, all in one cart.</h1>
        <p>Phones, laptops, and monitors at prices built for testing your next automation flow.</p>
        <div className="hero-stats">
          <div>
            <strong>{products.length || "8"}+</strong>
            <span>Products</span>
          </div>
          <div>
            <strong>3</strong>
            <span>Categories</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Checkout</span>
          </div>
        </div>
      </section>

      <div className="home-layout">
        <aside className="sidebar">
          <h3>Categories</h3>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              data-testid={`filter-${c.key || "all"}`}
              className={category === c.key ? "active" : ""}
              onClick={() => {
                setCategory(c.key);
                setSearchParams(c.key ? { category: c.key } : {});
              }}
            >
              {c.label}
            </button>
          ))}
        </aside>
        <div className="product-grid" data-testid="product-grid">
          {products.map((product) => (
            <div className="product-card" data-testid={`product-${product.id}`} key={product.id}>
              <Link to={`/product/${product.id}`}>
                <img src={product.image} alt={product.name} />
              </Link>
              <button
                type="button"
                className={`wishlist-toggle${wishlist.isSaved(product.id) ? " active" : ""}`}
                data-testid={`wishlist-toggle-${product.id}`}
                aria-label={`${wishlist.isSaved(product.id) ? "Remove" : "Add"} ${product.name} ${wishlist.isSaved(product.id) ? "from" : "to"} wishlist`}
                aria-pressed={wishlist.isSaved(product.id)}
                onClick={() => wishlist.toggle(product.id)}
              >
                {wishlist.isSaved(product.id) ? "\u2665" : "\u2661"}
              </button>
              <div className="product-card-body">
                <Link to={`/product/${product.id}`}>{product.name}</Link>
                <RatingBadge
                  averageRating={product.averageRating}
                  reviewCount={product.reviewCount}
                  testId={`rating-${product.id}`}
                />
                <span className="product-price">${product.price}</span>
                <button data-testid={`add-to-cart-${product.id}`} onClick={(e) => handleAdd(product.id, e)}>
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
