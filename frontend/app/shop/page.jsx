"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";
import { auth } from "../firebase/firebase";
import { useRouter } from "next/navigation";
import "@/app/shop/marquee.css";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState({});
  const currentUser = useSelector((state) => state.auth.currentUser);
  const router = useRouter();
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data.filter((p) => p.trending) : []);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [API_BASE]);

  const handleAddToCart = async (productId, size) => {
    if (!currentUser?.uid) return toast.error("Please login first");

    try {
      const user = auth.currentUser;
      if (!user) return toast.error("You must be logged in");

      const token = await user.getIdToken();
      const res = await fetch(`${API_BASE}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, size: size || null, quantity: 1 }),
      });

      if (!res.ok) throw new Error("Failed to add to cart");
      toast.success("Added to Cart!", { autoClose: 1500 });
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error("Failed to add to cart");
    }
  };

  const renderPrice = (product, sizeObj) => {
    const original = sizeObj?.originalPrice ?? product.originalPrice;
    const discounted = sizeObj?.discountedPrice ?? product.discountedPrice ?? original;
    const discountPercent =
      original && discounted && original > discounted
        ? Math.round(((original - discounted) / original) * 100)
        : 0;

    return (
      <div className="flex items-center gap-3 mb-5">
        {discountPercent > 0 && <span className="text-lg text-gray-500 line-through">₹{original}</span>}
        <span className="text-2xl font-extrabold text-pink-600">₹{discounted}</span>
        {discountPercent > 0 && <span className="text-sm font-semibold text-green-600">{discountPercent}% OFF</span>}
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-b from-pink-50 via-white to-pink-100 min-h-screen flex flex-col font-sans">
      <Header />

      {/* Marquee Banner */}
      <div className="marquee-container shadow-md rounded-xl bg-pink-50 my-4">
        <div className="marquee-content text-pink-700 font-semibold text-sm sm:text-base">
          🎉 Free Shipping on Orders Above ₹1499! &nbsp;|&nbsp; New Arrivals Are Here! &nbsp;|&nbsp; Limited Time Sale: Up to 50% OFF! &nbsp;|&nbsp; Click on <strong>Products</strong> above for more! 🎉
        </div>
      </div>

      <main className="flex-1 pt-6 mb-10 sm:pt-12 px-4 sm:px-12 max-w-7xl mx-auto">
        {loading ? (
          <p className="text-center py-20 text-gray-600 text-lg animate-pulse">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-center py-20 text-gray-600 text-lg">No trending products available.</p>
        ) : (
          <>
            <div className="mb-8 px-6 py-3 bg-gradient-to-r from-yellow-100 via-pink-100 to-pink-200 rounded-2xl text-center shadow-lg text-pink-700 font-bold text-lg sm:text-xl">
              Check Out Our Trending & Best Selling Products here! ⭐
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {products.map((product) => {
                const hasSizes = product.sizes?.length > 0;
                const selectedSize = hasSizes ? selectedSizes[product._id] || product.sizes[0].size : null;
                const sizeObj = hasSizes ? product.sizes.find((s) => s.size === selectedSize) || product.sizes[0] : null;

                return (
                  <div
                    key={product._id}
                    className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-5 flex flex-col items-center relative border border-pink-100"
                  >
                    <div className="relative w-full h-64 mb-5 rounded-xl overflow-hidden shadow-sm">
                      <Image
                        src={product.imageUrl.startsWith("http") ? product.imageUrl : `/${product.imageUrl}`}
                        alt={product.title}
                        fill
                        className="object-cover rounded-xl"
                      />
                      <span
                        className={`absolute top-3 left-3 px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${
                          product.inStock
                            ? "bg-green-100 text-green-700 border border-green-300"
                            : "bg-red-100 text-red-700 border border-red-300"
                        }`}
                      >
                        {product.inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-gray-900 text-center mb-1">{product.title}</h2>
                    <p className="text-gray-600 text-sm mb-3 text-center line-clamp-2">{product.description}</p>

                    {hasSizes && (
                      <select
                        value={selectedSize}
                        onChange={(e) =>
                          setSelectedSizes((prev) => ({ ...prev, [product._id]: e.target.value }))
                        }
                        className="mb-4 px-3 py-2 border border-gray-300 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 transition"
                      >
                        {product.sizes.map((s) => (
                          <option key={s.size} value={s.size}>
                            {s.size}
                          </option>
                        ))}
                      </select>
                    )}

                    {renderPrice(product, sizeObj)}

                    <button
                      disabled={!product.inStock}
                      onClick={() => product.inStock && handleAddToCart(product._id, selectedSize)}
                      className={`w-full py-3 rounded-xl font-semibold shadow-md mb-2 ${
                        product.inStock
                          ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white cursor-pointer"
                          : "bg-gray-300 text-gray-600 cursor-not-allowed"
                      }`}
                    >
                      {product.inStock ? "Add to Cart" : "Unavailable"}
                    </button>

                    <button
                      onClick={() => router.push(`/viewProduct/${product._id}`)}
                      className="w-full py-3 rounded-xl font-semibold shadow-md bg-white border border-gray-300 text-gray-700 hover:bg-pink-50"
                    >
                      View Product
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      <Footer />
      <ToastContainer position="bottom-right" />
    </div>
  );
}
