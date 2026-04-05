// backend/routes/payment.js
import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/order.js";
import Product from "../models/product.js";

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ✅ POST /api/payment/initiate
router.post("/initiate", async (req, res) => {
  try {
    const { cart, userId, metadata } = req.body;

    if (!userId) return res.status(400).json({ error: "userId is required" });
    if (!cart || !cart.length) return res.status(400).json({ error: "Cart is empty" });

    // Check if an order for this metadata.refOrderId already exists
    let existingOrder = null;
    if (metadata?.refOrderId) {
      existingOrder = await Order.findOne({ orderId: metadata.refOrderId });
    }

    if (existingOrder) {
      // If already paid, return error
      if (existingOrder.status === "paid") {
        return res.status(400).json({ error: "Order already paid" });
      }
      // Otherwise, return existing pending order details
      return res.json({
        success: true,
        orderId: existingOrder.orderId,
        total: existingOrder.total,
        razorpayOrderId: existingOrder.razorpayOrderId,
        key: process.env.RAZORPAY_KEY_ID,
      });
    }

    // Populate products from DB
    const populatedCart = await Promise.all(
      cart.map(async (item) => {
        const product = await Product.findById(item.product);
        if (!product) throw new Error(`Product not found: ${item.product}`);
        return { ...item, product };
      })
    );

    // Generate a unique order ID if none exists
    const orderId = metadata?.refOrderId || `ORD-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;

    // Calculate total
    const total = populatedCart.reduce((sum, item) => {
      const product = item.product || {};
      let price = 0;

      if (product.sizes?.length && item.size) {
        const sizeObj = product.sizes.find((s) => s.size === item.size);
        if (sizeObj) {
          price = sizeObj.discountedPrice || sizeObj.originalPrice || 0;
        }
      }

      if (!price) {
        price = product.discountedPrice ?? product.originalPrice ?? item.unitPrice ?? 0;
      }

      return sum + price * (item.quantity ?? 1);
    }, 0);

    if (total <= 0) return res.status(400).json({ error: "Invalid total amount" });

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(total * 100), // amount in paise
      currency: "INR",
      receipt: orderId,
    });

    // Save order in DB
    const newOrder = new Order({
      userId,
      orderId,
      cart,
      total,
      status: "pending",
      razorpayOrderId: razorpayOrder.id,
    });

    await newOrder.save();

    res.json({
      success: true,
      orderId,
      total,
      razorpayOrderId: razorpayOrder.id,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Payment initiation error:", err);
    res.status(500).json({ error: err.message || "Payment initiation failed" });
  }
});

// ✅ POST /api/payment/verify
router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment data" });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      { status: "paid" },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, message: "Payment verified successfully", order });
  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({ error: "Payment verification failed" });
  }
});

// ✅ GET /api/payment/order/:id
router.get("/order/:id", async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id }).populate({
      path: "cart.product",
      model: Product,
    });

    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order info" });
  }
});

export default router;
