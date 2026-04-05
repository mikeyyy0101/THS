"use client";

import React from "react";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { motion } from "framer-motion";

export default function ShippingPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 bg-gradient-to-b from-pink-50 to-white px-6 py-16 md:px-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto bg-white shadow-xl rounded-3xl p-10"
        >
          <h1 className="text-4xl font-extrabold text-pink-700 mb-6 text-center font-[Poppins]">
            Shipping Policy 🚚
          </h1>

          <p className="text-gray-700 mb-4 text-lg">
            At <span className="font-semibold text-pink-600">HOPESTORE</span>, we aim to deliver your products as quickly and safely as possible. Please read our shipping policy below:
          </p>

          <h2 className="text-2xl font-bold text-pink-700 mt-6 mb-2">1. Shipping Methods</h2>
          <p className="text-gray-700 mb-4">
            We offer standard and express shipping options. Shipping fees are calculated at checkout based on weight, size, and destination.
          </p>

          <h2 className="text-2xl font-bold text-pink-700 mt-6 mb-2">2. Processing Time</h2>
          <p className="text-gray-700 mb-4">
            Orders are processed within 1-2 business days. You will receive a confirmation email once your order has been shipped.
          </p>

          <h2 className="text-2xl font-bold text-pink-700 mt-6 mb-2">3. Delivery Time</h2>
          <p className="text-gray-700 mb-4">
            - Standard shipping: 5-7 business days<br />
            - Express shipping: 2-3 business days<br />
            Delivery times may vary depending on your location and unforeseen circumstances.
          </p>

          <h2 className="text-2xl font-bold text-pink-700 mt-6 mb-2">4. International Shipping</h2>
          <p className="text-gray-700 mb-4">
            Currently, we only ship within India. International shipping may be added in the future.
          </p>

          <h2 className="text-2xl font-bold text-pink-700 mt-6 mb-2">5. Shipping Issues</h2>
          <p className="text-gray-700 mb-4">
            If your order is delayed, lost, or damaged, please contact our support team at <span className="font-semibold text-pink-600">support@hopestore.in</span> immediately. We will work to resolve the issue as quickly as possible.
          </p>

          <p className="text-gray-700 mt-6">
            Thank you for shopping with <span className="font-semibold text-pink-600">HOPESTORE</span>! We appreciate your trust and aim to provide the best service possible.
          </p>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
