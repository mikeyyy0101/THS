"use client";

import React from "react";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { motion } from "framer-motion";

export default function ReturnsExchangesPage() {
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
            Returns & Exchanges
          </h1>

          <p className="text-gray-700 mb-6 text-lg text-center">
            Thank you for shopping with <span className="font-semibold text-pink-600">HOPESTORE</span>! As a small, growing business, we are committed to providing you with high-quality products and a great shopping experience.
          </p>

          <p className="text-gray-700 mb-4 text-lg">
            Currently, we do not offer a returns or exchanges policy. Every product is carefully checked and packaged with love before it reaches you.
          </p>

          <p className="text-gray-700 mb-4 text-lg">
            If you encounter any issues with your order or have any questions, please do not hesitate to contact us at{" "}
            <span className="font-semibold text-pink-600">support@hopestore.in</span>. We are always happy to help and listen to your feedback!
          </p>

          <p className="text-gray-700 mt-6 text-lg">
            We appreciate your support as we grow. Your satisfaction means everything to us, and we are constantly working to improve our products and services.
          </p>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
