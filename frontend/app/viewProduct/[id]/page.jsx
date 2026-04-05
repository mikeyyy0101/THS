"use client";
import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { ShoppingCart, X } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { auth } from "../../firebase/firebase";
import Header from "@/app/components/HeaderShop";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [showImage, setShowImage] = useState(false);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // Fetch Product
  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, API_BASE]);

  // Add to Cart
  const handleAddToCart = async () => {
    const user = auth.currentUser;
    if (!user) return toast.error("Please login first!");
    if (product?.sizes?.length > 0 && !selectedSize)
      return toast.error("Please select a size");

    try {
      const token = await user.getIdToken(true);
      const res = await fetch(`${API_BASE}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: user.uid,
          productId: product._id,
          size: selectedSize || null,
          quantity: 1,
        }),
      });
      if (!res.ok) throw new Error("Failed to add to cart");
      toast.success("Added to cart!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Error adding to cart");
    }
  };

  // Derived active size
  const activeSize = useMemo(() => {
    if (!product?.sizes?.length) return null;
    return product.sizes.find((s) => s.size === selectedSize) || product.sizes[0];
  }, [product, selectedSize]);

  // Price info
  const priceInfo = useMemo(() => {
    const source = activeSize || product;
    if (!source) return { original: 0, discounted: 0, discountPercent: 0 };
    const original = Number(source.originalPrice || source.price) || 0;
    const discounted = Number(source.discountedPrice) || original;
    const discountPercent =
      original > 0 && discounted < original
        ? Math.round(((original - discounted) / original) * 100)
        : 0;
    return { original, discounted, discountPercent };
  }, [activeSize, product]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );

  if (!product)
    return (
      <p className="text-center py-20 text-gray-500 text-lg">Product not found.</p>
    );

  return (
    <>
      <Header />
      <section className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-10 p-6 sm:p-10">
          {/* Product Image */}
          <div
            className="relative w-full aspect-square cursor-pointer rounded-2xl overflow-hidden shadow-md"
            onClick={() => setShowImage(true)}
          >
            <Image
              src={product.imageUrl?.startsWith("http") ? product.imageUrl : `/${product.imageUrl}`}
              alt={product.title}
              fill
              loading="lazy"
              className="object-cover rounded-2xl"
            />
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">{product.title}</h1>
              <p className="text-gray-700 leading-relaxed mb-4">{product.description}</p>

              {/* Price */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                {priceInfo.discountPercent > 0 ? (
                  <>
                    <span className="text-lg text-gray-500 line-through">₹{priceInfo.original}</span>
                    <span className="text-3xl font-extrabold text-pink-600">₹{priceInfo.discounted}</span>
                    <span className="text-sm font-semibold text-green-600">{priceInfo.discountPercent}% OFF</span>
                  </>
                ) : (
                  <span className="text-3xl font-extrabold text-pink-600">₹{priceInfo.original}</span>
                )}
              </div>

              {/* Stock Status */}
              <span
                className={`inline-block px-4 py-1.5 text-sm font-medium rounded-full border ${
                  product.inStock
                    ? "bg-green-50 text-green-700 border-green-300"
                    : "bg-red-50 text-red-700 border-red-300"
                }`}
              >
                {product.inStock ? "✅ In Stock" : "❌ Out of Stock"}
              </span>

              {/* Size Options */}
              {product.sizes?.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Choose Size</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedSize(size.size)}
                        className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
                          selectedSize === size.size
                            ? "bg-pink-600 text-white border-pink-700 shadow-sm"
                            : "border-gray-300 hover:border-pink-500 text-gray-700"
                        }`}
                      >
                        {size.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Add to Cart */}
            <button
              disabled={!product.inStock}
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-3 py-4 text-lg font-semibold rounded-xl shadow-md transition-all ${
                product.inStock
                  ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              <ShoppingCart size={22} />
              {product.inStock ? "Add to Cart" : "Unavailable"}
            </button>
          </div>
        </div>
      </section>

      {/* Fullscreen Image Modal */}
      {showImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 backdrop-blur-sm">
          <button
            onClick={() => setShowImage(false)}
            className="absolute top-6 right-6 text-white hover:text-gray-300 transition"
          >
            <X size={34} />
          </button>
          <img
            src={product.imageUrl?.startsWith("http") ? product.imageUrl : `/${product.imageUrl}`}
            alt={product.title}
            className="max-w-[90%] max-h-[90%] rounded-2xl shadow-lg object-contain"
          />
        </div>
      )}

      <ToastContainer position="top-right" autoClose={2000} />
    </>
  );
}
