"use client";

import { useEffect, useState, memo } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "../../components/HeaderShop";
import Footer from "@/app/components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

// ✅ Pure memoized UI component (renders only once)
const StaticLayout = memo(({ children }) => (
  <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-100">
    <Header />
    <main className="max-w-4xl mx-auto p-6 sm:p-10">{children}</main>
    <Footer />
  </div>
));
StaticLayout.displayName = "StaticLayout";

export default function PaymentPage() {
  const { id: orderId } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // ✅ Fetch order dynamically
  useEffect(() => {
    if (!orderId) return;
    let ignore = false;

    async function fetchOrder() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/payment/order/${orderId}`);
        if (!res.ok) throw new Error("Failed to fetch order info");
        const data = await res.json();
        if (!ignore) setOrder(data);
      } catch (err) {
        console.error("Payment page fetch error:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchOrder();
    return () => {
      ignore = true; // prevent state updates after unmount
    };
  }, [orderId]);

  // ✅ Price helpers
  const getItemPrice = (item) => {
    const product = item.product || {};
    if (product.sizes?.length && item.size) {
      const s = product.sizes.find((sz) => sz.size === item.size);
      return s?.discountedPrice || s?.originalPrice || 0;
    }
    return product.discountedPrice ?? product.originalPrice ?? product.price ?? item.unitPrice ?? 0;
  };

  const getOrderTotal = (order) =>
    order?.cart?.reduce((sum, i) => sum + getItemPrice(i) * (i.quantity || 1), 0) || 0;

  const total = getOrderTotal(order);

  // ✅ Load Razorpay SDK dynamically
  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayNow = async () => {
    if (!order?.cart?.length) return alert("Cart is empty");
    setProcessing(true);

    try {
      const currentUser = { uid: "USER_ID_HERE" }; // Replace with actual user from auth

      const initRes = await fetch(`${API_BASE}/api/payment/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.uid,
          cart: order.cart,
          metadata: { refOrderId: order.orderId },
        }),
      });

      if (!initRes.ok) throw new Error(await initRes.text());
      const initData = await initRes.json();

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) throw new Error("Failed to load Razorpay SDK");

      const options = {
        key: RAZORPAY_KEY,
        amount: initData.total * 100,
        currency: "INR",
        name: "The Hopestore",
        description: `Payment for ${initData.orderId}`,
        order_id: initData.razorpayOrderId,
        prefill: {
          name: order.metadata?.customerName || "",
          email: order.metadata?.customerEmail || "",
          contact: order.metadata?.customerPhone || "",
        },
        theme: { color: "#ec4899" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${API_BASE}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            router.push(verifyData.success ? `/success?orderId=${order.orderId}` : "/failed");
          } catch {
            router.push("/failed");
          } finally {
            setProcessing(false);
          }
        },
        modal: { ondismiss: () => setProcessing(false) },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      console.error("Checkout error:", err);
      alert(err.message || "Checkout failed");
      setProcessing(false);
    }
  };

  // ✅ Dynamic Section
  const DynamicContent = () => {
    if (loading)
      return (
        <p className="text-center py-10 animate-pulse text-gray-500">
          Loading payment info…
        </p>
      );
    if (!order)
      return (
        <p className="text-center py-10 text-red-500">
          Failed to load order.
        </p>
      );

    return (
      <>
        {/* Order Info */}
        <section className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          <p className="text-gray-700 font-medium text-sm sm:text-base">
            <span className="font-semibold">Order ID:</span> {order.orderId}
          </p>
        </section>

        {/* Items List */}
        <section className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold mb-4 text-gray-900">
            Items in Your Order
          </h2>
          <ul className="divide-y divide-gray-200">
            {order.cart.map((it, i) => (
              <li
                key={i}
                className="flex flex-col sm:flex-row justify-between py-4 items-start sm:items-center gap-2 sm:gap-0"
              >
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                  <p className="font-medium text-gray-900">{it.product?.title || "Item"}</p>
                  {it.size && <p className="text-sm text-gray-500">Size: {it.size}</p>}
                  <p className="text-sm text-gray-500">Qty: {it.quantity || 1}</p>
                </div>
                <div className="text-right mt-2 sm:mt-0">
                  <p className="font-semibold text-gray-900 text-lg sm:text-xl">
                    ₹{(getItemPrice(it) * (it.quantity || 1)).toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-400">
                    ({getItemPrice(it)} × {it.quantity || 1})
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Total */}
        <section className="bg-white rounded-3xl shadow-lg p-6 mb-6 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-gray-900">Total:</p>
          <p className="text-2xl sm:text-3xl font-serif font-extrabold text-pink-600 mt-2 sm:mt-0">
            ₹{total.toFixed(2)}
          </p>
        </section>

        {/* Pay Button */}
        <div className="flex justify-center">
          <button
            onClick={handlePayNow}
            disabled={processing}
            className="px-12 py-3 bg-pink-500 cursor-pointer hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-3xl font-bold shadow-lg transition-all duration-300 text-lg sm:text-xl"
          >
            {processing ? "Processing…" : `Pay ₹${total.toFixed(2)}`}
          </button>
        </div>
      </>
    );
  };

  return (
    <StaticLayout>
      <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-pink-700 text-center mb-8">
        Payment Summary
      </h1>
      <DynamicContent />
    </StaticLayout>
  );
}
