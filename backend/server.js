import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import paymentRoute from "./routes/payment.js";
import orderRoutes from "./routes/order.js";
import contactRoutes from "./routes/contact.js";
import uploadRoutes from "./routes/uploadRoutes.js";


dotenv.config();

const app = express();

// ✅ Allowed origins (customize with your domain later)
const allowedOrigins = [
  "http://localhost:3000",            // local dev
  "https://ths-pzwz.vercel.app",      // main production
  "https://ths-eel0.onrender.com",    // backend domain (self)
  "https://ths.vercel.app",           // optional alias
  "https://www.ths.vercel.app",       // optional alias
];

// ✅ Universal CORS handler
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman, SSR)
      if (!origin) return callback(null, true);

      // Allow all Vercel preview deployments (auto-generated URLs)
      const vercelPreview = /\.vercel\.app$/.test(origin);

      if (allowedOrigins.includes(origin) || vercelPreview) {
        callback(null, true);
      } else {
        console.warn("❌ Blocked by CORS:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

app.use(express.json());

// ✅ Routes
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoute);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/upload", uploadRoutes);
console.log(process.env.CLOUDINARY_CLOUD_NAME);
app.get("/", (req, res) => {
  res.send("API is running...");
});

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
