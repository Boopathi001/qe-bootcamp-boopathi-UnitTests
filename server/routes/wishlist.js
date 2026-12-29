import { Router } from "express";
import { addToWishlist, removeFromWishlist } from "../utils/wishlist.js";
import { getProductById } from "../data/products.js";

const router = Router();

const sessionWishlists = new Map();

const getWishlist = (sessionId) => sessionWishlists.get(sessionId) || [];

const toResponse = (wishlist) => ({ items: wishlist.map(getProductById).filter(Boolean) });

router.get("/:sessionId", (req, res) => {
  res.json(toResponse(getWishlist(req.params.sessionId)));
});

router.post("/:sessionId/add", (req, res) => {
  const { productId } = req.body || {};
  try {
    const wishlist = addToWishlist(getWishlist(req.params.sessionId), productId);
    sessionWishlists.set(req.params.sessionId, wishlist);
    res.json(toResponse(wishlist));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/:sessionId/remove", (req, res) => {
  const { productId } = req.body || {};
  const wishlist = removeFromWishlist(getWishlist(req.params.sessionId), productId);
  sessionWishlists.set(req.params.sessionId, wishlist);
  res.json(toResponse(wishlist));
});

export default router;
