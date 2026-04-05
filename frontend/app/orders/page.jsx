"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Loader2, PackageCheck } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { auth } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import HeaderShop from "../components/HeaderShop";
import Footer from "../components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const OrdersPage = () => {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ----------------------------------
     Helpers
  -----------------------------------*/

  const getItemPrice = useCallback((item) => {
    const product = item?.product;
    if (!product) return 0;

    if (product.sizes?.length && item.size) {
      const sizeObj = product.sizes.find((s) => s.size === item.size);
      return sizeObj?.discountedPrice ?? sizeObj?.originalPrice ?? 0;
    }

    return product.discountedPrice ?? product.originalPrice ?? 0;
  }, []);

  const totalOrders = useMemo(() => orders.length, [orders]);

  /* ----------------------------------
     Fetch Orders
  -----------------------------------*/

  const fetchOrders = useCallback(async (user) => {
    try {
      const token = await user.getIdToken(true);

      const { data } = await axios.get(`${API_BASE}/api/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch orders error:", error);
      toast.error("Unable to fetch your orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!isMounted) return;

      if (!user) {
        toast.error("Please log in to view your orders.");
        setOrders([]);
        setLoading(false);
        return;
      }

      fetchOrders(user);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [fetchOrders]);

  /* ----------------------------------
     UI States
  -----------------------------------*/

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-4 bg-pink-50">
        <Loader2 className="animate-spin w-10 h-10 text-pink-500" />
        <span className="text-pink-600 font-semibold text-lg">
          Loading your orders...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-100 text-gray-900 flex flex-col">
      <HeaderShop />

      <main className="flex-1 px-5 md:px-16 py-12 max-w-6xl mx-auto w-full">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-12 text-center text-pink-600">
          My Orders
        </h1>

        {totalOrders === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-3xl shadow-xl border max-w-xl mx-auto"
          >
            <p className="text-lg font-semibold text-gray-600">
              You haven’t placed any orders yet.
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Start shopping to see your orders here.
            </p>

            <button
              onClick={() => router.push("/shop")}
              className="mt-6 px-8 py-3 bg-pink-600 text-white rounded-full font-bold hover:bg-pink-700 transition hover:scale-105"
            >
              Shop Now
            </button>
          </motion.div>
        ) : (
          <>
            <div className="grid gap-8 md:grid-cols-2">
              {orders.map((order, index) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="bg-white rounded-3xl p-6 shadow-lg border hover:shadow-xl transition"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-lg">
                      Order #{order.orderId?.slice(-6) ?? "XXXXXX"}
                    </h2>

                    <span className="flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">
                      <PackageCheck size={16} /> Paid
                    </span>
                  </div>

                  <div className="text-sm text-gray-700 space-y-1 mb-4">
                    <p>
                      <span className="font-medium">Date:</span>{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                    <p>
                      <span className="font-medium">Items:</span>{" "}
                      {order.cart?.length ?? 0}
                    </p>
                    <p>
                      <span className="font-medium">Total:</span>{" "}
                      <span className="font-bold text-pink-600">
                        ₹{order.total ?? 0}
                      </span>
                    </p>
                  </div>

                  <ul className="border-t pt-3 space-y-3">
                    {order.cart?.map((item, i) => (
                      <li
                        key={`${order._id}-${i}`}
                        className="flex justify-between items-center bg-gray-50 p-3 rounded-xl"
                      >
                        <div className="flex gap-3 items-center">
                          {item.product?.imageUrl && (
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.title}
                              className="w-14 h-14 object-cover rounded-lg"
                            />
                          )}

                          <div>
                            <p className="font-medium">
                              {item.product?.title ?? "Product"}
                            </p>
                            {item.size && (
                              <p className="text-xs text-gray-500">
                                Size: {item.size}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-right text-sm">
                          <p>Qty: {item.quantity}</p>
                          <p className="font-semibold">
                            ₹
                            {(
                              getItemPrice(item) * item.quantity
                            ).toFixed(2)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center mt-12">
              <button
                onClick={() => router.push("/shop")}
                className="px-8 py-3 bg-pink-600 text-white rounded-full font-bold hover:bg-pink-700 transition hover:scale-105"
              >
                Shop More Products
              </button>
            </div>
          </>
        )}
      </main>

      <Footer />
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
};

export default OrdersPage;
