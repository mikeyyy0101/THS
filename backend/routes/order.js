import express from "express";
import Order from "../models/order.js";
import admin from "../admin/firebaseAdmin.js";

const router = express.Router();

// GET all orders for logged-in user
router.get("/", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const uid = decoded.uid;

    const orders = await Order.find({ userId: uid, status: "paid" })
      .populate("cart.product", "title imageUrl originalPrice discountedPrice sizes")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    console.error("❌ Fetch orders error:", err);
    res.status(401).json({ error: "Invalid token" });
  }
});

// GET single order by orderId
router.get("/:orderId", async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate("cart.product", "title imageUrl originalPrice discountedPrice sizes");

    if (!order) return res.status(404).json({ error: "Order not found" });

    res.status(200).json(order);
  } catch (err) {
    console.error("❌ Fetch single order error:", err);
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

export default router;
