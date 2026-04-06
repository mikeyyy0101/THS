"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function CartItemCard({ product, item, priceToShow, setCart, currentUser }) {
  const [quantity, setQuantity] = useState(item.quantity);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const displayPrice = product.sizes?.length
    ? product.sizes.find((s) => s.size === item.size)?.discountedPrice ||
      product.sizes.find((s) => s.size === item.size)?.originalPrice ||
      0
    : priceToShow;

  const updateCartQuantity = useCallback(
    async (newQuantity, change) => {
      if (!currentUser) return toast.error("Please login to update cart");
      if (newQuantity < 1) return toast.info("Quantity cannot be less than 1. Use Remove button.");
      if (isUpdating) return;

      setIsUpdating(true);

      try {
        setQuantity(newQuantity);
        setCart((prevCart) =>
          prevCart.map((c) =>
            c.productId === item.productId && c.size === item.size
              ? { ...c, quantity: newQuantity }
              : c
          )
        );

        const token = await currentUser.getIdToken();
        const res = await fetch(`${API_BASE}/api/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: product.id || product._id,
            size: item.size,
            quantity: change,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data?.error || "Failed to update cart");
        }
      } catch (err) {
        console.error("Cart update error:", err);
        toast.error(err.message || "Failed to update cart");

        setQuantity((prev) => prev - change);
        setCart((prevCart) =>
          prevCart.map((c) =>
            c.productId === item.productId && c.size === item.size
              ? { ...c, quantity: c.quantity - change }
              : c
          )
        );
      } finally {
        setIsUpdating(false);
      }
    },
    [currentUser, isUpdating, item.productId, item.size, product.id, product._id, setCart]
  );

  const increment = () => updateCartQuantity(quantity + 1, +1);
  const decrement = () => updateCartQuantity(quantity - 1, -1);

  const removeItem = useCallback(async () => {
    if (!currentUser) return toast.error("Please login first!");
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch(`${API_BASE}/api/cart/remove`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: item.productId, size: item.size }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Failed to remove item");
      }

      setCart((prevCart) =>
        prevCart.filter(
          (c) => !(c.productId === item.productId && c.size === item.size)
        )
      );
      toast.success("Item removed from cart");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to remove item");
    }
  }, [currentUser, item.productId, item.size, setCart]);

  return (
    <li className="flex flex-col sm:flex-row bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 p-4 sm:p-6 gap-4">
      {/* Product Image */}
      <div className="relative w-full sm:w-36 md:w-48 h-36 md:h-48 flex-shrink-0 border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-gray-50">
        <Image
          src={product.imageUrl?.startsWith("http") ? product.imageUrl : `/${product.imageUrl}`}
          alt={product.title || "Product"}
          fill
          className="object-contain"
        />
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <p className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">{product.title}</p>
          {item.size && <p className="text-sm text-gray-500 mb-2">Size: {item.size}</p>}
          <p className="text-pink-600 font-bold text-lg sm:text-xl">₹{displayPrice}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-4 gap-4">
          {/* Left Actions */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <button
              onClick={() => router.push(`/viewProduct/${product.id || product._id}`)}
              className="px-4 py-2 rounded-lg font-semibold border border-pink-200 text-pink-700 bg-pink-50 hover:bg-pink-100 hover:scale-105 transition-all duration-200"
            >
              View
            </button>
            <button
              onClick={removeItem}
              className="px-4 py-2 rounded-lg font-semibold bg-pink-600 text-white hover:bg-pink-700 hover:scale-105 transition-all duration-200"
            >
              Remove
            </button>
          </div>

          {/* Quantity */}
<div className="flex items-center justify-center sm:justify-start mt-3">
  <div className="flex items-center border rounded-lg overflow-hidden bg-gray-50 shadow-sm">
    
    <button
      onClick={decrement}
      disabled={isUpdating || quantity <= 1}
      className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-base font-bold
      ${isUpdating || quantity <= 1 
        ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
        : "bg-black text-white hover:bg-gray-800"}`}
    >
      -
    </button>

    <span className="w-10 sm:w-12 text-center text-sm sm:text-base font-medium text-black">
      {quantity}
    </span>

    <button
      onClick={increment}
      disabled={isUpdating}
      className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-base font-bold
      ${isUpdating 
        ? "bg-black text-gray-400 cursor-not-allowed" 
        : "bg-black text-white hover:bg-gray-800"}`}
    >
      +
    </button>

  </div>
</div>
        </div>
      </div>
    </li>
  );
}
