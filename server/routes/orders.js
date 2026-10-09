import { Router } from "express";
import { requireAuth } from "../utils/auth.js";
import { getOrdersByUser, getOrderForUser } from "../data/orders.js";
import { toOrderSummary } from "../utils/orders.js";

const router = Router();

router.use(requireAuth);

router.get("/", (req, res) => {
  res.json({ orders: getOrdersByUser(req.userId).map(toOrderSummary) });
});

router.get("/:orderId", (req, res) => {
  const order = getOrderForUser(req.userId, req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  res.json(order);
});

export default router;
