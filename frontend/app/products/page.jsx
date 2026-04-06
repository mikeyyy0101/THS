"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";
import DebugUser from "@/debugger/debug";
import { auth } from "../firebase/firebase";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [selectedSizes, setSelectedSizes] = useState({});
  const router = useRouter();
  const currentUser = useSelector((state) => state.auth.currentUser);

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "https://ths-eel0.onrender.com";

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching products:", error);
        toast.error("Failed to load products. Try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [API_BASE]);

  const getImageSrc = (url) => {
  if (!url || typeof url !== "string") return "/placeholder.png";

  // absolute URL (http, https, //)
  if (/^(https?:)?\/\//i.test(url)) return url;

  // already starts with /
  if (url.startsWith("/")) return url;

  // fallback: local file
  return `/${url}`;
};

  const filteredProducts = products.filter((product) =>
    filter === "All" ? true : product.category.toLowerCase() === filter.toLowerCase()
  );

  const handleAddToCart = async (productId, size) => {
    if (!currentUser) return toast.error("Please login to add items to cart");
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch(`${API_BASE}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, size, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to add to cart");
      toast.success("Added to Cart!");
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error(err.message || "Failed to add to cart");
    }
  };

  return (
    <div className="bg-gradient-to-b from-pink-50 via-white to-pink-100 min-h-screen flex flex-col font-sans">
      <Header />

      {/* Category Filters */}
      <div className="flex gap-4 justify-center py-10">
        {["All", "Tote Bag", "Hoodie"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full font-semibold transition ${
              filter === cat
                ? "bg-pink-600 text-white"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-pink-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <main className="flex-1 pt-12 mb-10 px-6 sm:px-12">
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
    
    {loading ? (
      // ✅ Skeleton Loader
      Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 animate-pulse"
        >
          <div className="w-full h-56 bg-gray-200 rounded-xl mb-4" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-full mb-4" />
          <div className="h-10 bg-gray-200 rounded-xl mb-2" />
          <div className="h-10 bg-gray-200 rounded-xl" />
        </div>
      ))
    ) : filteredProducts.length === 0 ? (
      <p className="text-center text-gray-500 text-lg col-span-full">
        No products found in this category.
      </p>
    ) : (
            filteredProducts.map((product) => {
              const hasSizes = product.sizes?.length > 0;
              const selectedSize = hasSizes
                ? selectedSizes[product._id] || product.sizes[0].size
                : null;
              const sizeObj = hasSizes
                ? product.sizes.find((s) => s.size === selectedSize)
                : null;

              const originalPrice = sizeObj?.originalPrice ?? product.originalPrice;
              const discountedPrice = sizeObj?.discountedPrice ?? product.discountedPrice ?? originalPrice;
              const discountPercent =
                originalPrice > discountedPrice
                  ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
                  : 0;

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 flex flex-col items-center transition hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative w-full h-56 mb-4">
                    <Image
                      src={getImageSrc(product.imageUrl)}
                      alt={product.title}
                      fill
                      className="object-cover rounded-xl shadow-sm"
                    />
                    <span
                      className={`absolute top-3 left-3 px-3 py-1 text-xs font-semibold rounded-full ${
                        product.inStock
                          ? "bg-green-100 text-green-700 border border-green-300"
                          : "bg-red-100 text-red-700 border border-red-300"
                      }`}
                    >
                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h2 className="text-lg font-semibold text-gray-800 mb-2 text-center">{product.title}</h2>
                  <p className="text-gray-600 text-sm mb-4 text-center line-clamp-2">{product.description}</p>

                  {/* Size Selector */}
                  {hasSizes && (
                    <select
                      value={selectedSize}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({ ...prev, [product._id]: e.target.value }))
                      }
                      className="mb-4 px-2 py-2 border border-black/50 text-black rounded-lg"
                    >
                      {product.sizes.map((s) => (
                        <option key={s.size} value={s.size}>
                          {s.size}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Price */}
                  <div className="mb-4 text-center">
                    {discountPercent > 0 && (
                      <span className="text-gray-500 line-through mr-2">₹{originalPrice}</span>
                    )}
                    <span className="text-xl font-bold text-pink-600">{discountedPrice}</span>
                    {discountPercent > 0 && (
                      <span className="ml-2 text-sm font-semibold text-green-600">{discountPercent}% OFF</span>
                    )}
                  </div>

                  {/* Add to Cart */}
                  <button
                    disabled={!product.inStock}
                    onClick={() => product.inStock && handleAddToCart(product._id, hasSizes ? selectedSize : null)}
                    className={`w-full py-3 rounded-xl font-semibold shadow-md mb-2 transition ${
                      product.inStock
                        ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700 cursor-pointer"
                        : "bg-gray-300 text-gray-600 cursor-not-allowed"
                    }`}
                  >
                    {product.inStock ? "Add to Cart" : "Unavailable"}
                  </button>

                  {/* View Product */}
                  <button
                    onClick={() => router.push(`/viewProduct/${product._id}`)}
                    className="w-full py-3 rounded-xl font-semibold shadow-md bg-white border border-gray-300 text-gray-700 hover:bg-pink-50 transition"
                  >
                    View Product
                  </button>
                </div>
              );
            })
          )}
        </div>
      </main>

      <Footer />
      <ToastContainer />
      <DebugUser />
    </div>
  );
}
