import { Router } from "express";
import { getProductById } from "../data/products.js";
import { users } from "../data/users.js";
import { getReviews, getRatingSummary, upsertReview } from "../data/reviews.js";
import { validateReview } from "../utils/reviews.js";

const router = Router({ mergeParams: true });

// Resolves the mock bearer token issued by /api/auth/login ("mock-token-<userId>").
function authenticate(req, res, next) {
  const match = /^Bearer mock-token-(\d+)$/.exec(req.get("authorization") || "");
  const user = match && users.find((u) => u.id === Number(match[1]));
  if (!user) {
    return res.status(401).json({ error: "Please log in to leave a review" });
  }
  req.user = user;
  next();
}

function requireProduct(req, res, next) {
  const product = getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  req.product = product;
  next();
}

router.get("/", requireProduct, (req, res) => {
  res.json({ reviews: getReviews(req.product.id), ...getRatingSummary(req.product.id) });
});

router.post("/", requireProduct, authenticate, (req, res) => {
  let input;
  try {
    input = validateReview(req.body);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  const { review, created } = upsertReview(req.product.id, req.user, input);
  res.status(created ? 201 : 200).json({
    review,
    reviews: getReviews(req.product.id),
    ...getRatingSummary(req.product.id)
  });
});

export default router;
