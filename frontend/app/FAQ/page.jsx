"use client";

import React from "react";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import { motion } from "framer-motion";

export default function FAQPage() {
  const faqs = [
    {
      question: "Do you offer returns or exchanges?",
      answer:
        "Currently, we do not offer returns or exchanges as we are a small, growing business. Please contact us if you have any issues with your order.",
    },
    {
      question: "How can I contact customer support?",
      answer:
        "You can reach us at support@hopestore.in. We’re happy to help with any questions or concerns you have!",
    },
    {
      question: "Do you ship internationally?",
      answer:
        "At the moment, we ship only within India. We’re working on expanding our shipping options soon!",
    },
    {
      question: "How long does shipping take?",
      answer:
        "Orders are processed within 1-2 business days. Delivery time depends on your location and shipping method.",
    },
  ];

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
          <h1 className="text-4xl font-extrabold text-pink-700 mb-8 text-center font-[Poppins]">
            Frequently Asked Questions ❓
          </h1>

          <div className="space-y-6">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition">
                <h3 className="text-lg font-semibold text-pink-600 mb-2">{faq.question}</h3>
                <p className="text-gray-700">{faq.answer}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
