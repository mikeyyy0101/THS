import Cart from "../models/cart.js";
import Product from "../models/product.js";
import mongoose from "mongoose";

// Add to Cart
export const addToCart = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    console.log("REQ BODY:", req.body);
    const userId = req.user.id;
    const { productId, size, quantity = 1 } = req.body;

    if (!productId)
      return res.status(400).json({ error: "productId is required" });

    if (!mongoose.isValidObjectId(productId))
      return res.status(400).json({ error: "Invalid productId" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    console.log("Product found:", product);

    // Determine correct price
    let price = product.price || 0;
    if (product.sizes?.length && size) {
      const sizeObj = product.sizes.find((s) => s.size === size);
      if (!sizeObj) return res.status(400).json({ error: "Invalid size selected" });
      price = sizeObj.discountedPrice || sizeObj.originalPrice || price;
    } else {
      price = product.discountedPrice || product.originalPrice || price;
    }

    // Ensure title and imageUrl exist
    const title = product.title || "Product";
    const imageUrl = product.imageUrl || "placeholder.png";

    const newItem = {
      productId: product._id,
      size: size || null,
      quantity,
      price,
      title,
      imageUrl,
    };

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [newItem] });
    } else {
      const idx = cart.items.findIndex(
        (it) =>
          String(it.productId) === String(productId) &&
          String(it.size || "") === String(size || "")
      );
      if (idx > -1) {
        cart.items[idx].quantity += quantity;
      } else {
        cart.items.push(newItem);
      }
    }

    await cart.save();
    return res.json({ message: "Added to cart", item: newItem, items: cart.items });
  } catch (err) {
    console.error("Add to cart error:", err.message, err.stack);
    return res.status(500).json({ error: "Server error" });
  }
};


// Get Cart
export const getCart = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const userId = req.user.id;

    const cart = await Cart.findOne({ userId }).lean();
    if (!cart) return res.json([]);

    // Attach product details
    const detailed = await Promise.all(
      cart.items.map(async (it) => {
        const product = await Product.findById(it.productId).lean();
        return { ...it, product };
      })
    );

    return res.json(detailed);
  } catch (err) {
    console.error("Get cart error:", err.message, err.stack);
    return res.status(500).json({ error: "Server error" });
  }
};

// Remove from Cart
export const removeFromCart = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const userId = req.user.id;
    const { productId, size } = req.body;

    if (!productId) return res.status(400).json({ error: "Missing productId" });

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ error: "Cart not found" });

    cart.items = cart.items.filter(
      (it) =>
        !(String(it.productId) === String(productId) &&
          String(it.size || "") === String(size || ""))
    );

    await cart.save();

    const detailed = await Promise.all(
      cart.items.map(async (it) => {
        const product = await Product.findById(it.productId).lean();
        return { ...it, product };
      })
    );

    return res.json(detailed);
  } catch (err) {
    console.error("Remove from cart error:", err.message, err.stack);
    return res.status(500).json({ error: "Server error" });
  }
};
