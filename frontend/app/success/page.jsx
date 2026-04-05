"use client";

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { use } from "react"; // ✅ important for searchParams unwrapping

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

function OrderVerification({ orderId }) {
  const [orderExists, setOrderExists] = useState(null);

  useEffect(() => {
    async function verifyOrder() {
      if (!orderId) return setOrderExists(false);
      try {
        const res = await fetch(`${API_BASE}/api/orders/${orderId}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Order not found");
        const data = await res.json();
        setOrderExists(!!data);
      } catch (err) {
        console.error("Order fetch error:", err);
        setOrderExists(false);
      }
    }
    verifyOrder();
  }, [orderId]);

  if (orderExists === null)
    return <p className="text-gray-500 mt-4">Verifying your order...</p>;

  if (!orderExists)
    return (
      <p className="text-red-500 mt-4">
        Could not verify your order. Please check your email for details.
      </p>
    );

  return (
    <div className="mt-4 px-6 py-3 bg-pink-50 border border-pink-200 rounded-2xl shadow-inner">
      <p className="text-gray-800 text-lg sm:text-xl font-semibold">
        Your Order ID:{" "}
        <span className="text-pink-600 font-mono">{orderId}</span>
      </p>
    </div>
  );
}

export default function OrderPlacedPage({ searchParams }) {
  const router = useRouter();

  // ✅ Unwrap searchParams using React.use()
  const { orderId } = use(searchParams) || {};

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-pink-50 via-white to-pink-100 text-gray-900">
      <Header />

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-16 text-center">
        <div className="bg-white shadow-2xl rounded-3xl p-10 sm:p-16 flex flex-col items-center gap-8 border border-gray-100 hover:shadow-pink-200 transition-all duration-500">
          {/* Celebration Icon */}
          <div className="bg-pink-100 rounded-full w-28 h-28 flex items-center justify-center shadow-md animate-bounce">
            <span className="text-5xl sm:text-6xl">🎉</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl font-extrabold text-pink-600">
            Order Placed Successfully!
          </h1>

          {/* Subtext */}
          <p className="text-gray-700 text-lg sm:text-xl max-w-xl">
            Thank you for shopping with us! Your order is being processed and
            will be delivered soon. We appreciate your trust in us.
          </p>

          {/* Order Verification */}
          <OrderVerification orderId={orderId} />

          {/* Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push(`/orders?orderId=${orderId}`)}
              className="px-10 py-4 bg-pink-600 hover:bg-pink-700 text-white rounded-3xl font-bold text-lg shadow-lg transition-all hover:scale-105"
            >
              View Your Order
            </button>

            <button
              onClick={() => router.push("/shop")}
              className="px-10 py-4 bg-white border border-gray-300 hover:border-pink-300 hover:bg-pink-50 text-gray-800 rounded-3xl font-semibold text-lg shadow-md transition-all hover:scale-105"
            >
              Continue Shopping
            </button>
          </div>

          <p className="mt-6 text-gray-400 text-sm sm:text-base max-w-md">
            You’ll receive an email confirmation shortly with all your order
            details. Keep your order ID safe for tracking.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
