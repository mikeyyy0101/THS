"use client";

import React from "react";
import { useRouter } from "next/navigation";
import HeaderShop from "../components/HeaderShop";
import Footer from "../components/Footer";
import { XCircle } from "lucide-react";

const FailedPage = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-pink-50 via-white to-pink-100 text-gray-900">
      <HeaderShop />

      <main className="flex-1 flex flex-col justify-start items-center px-6 sm:px-10 text-center">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-lg flex flex-col items-center gap-6 mt-20">
          <XCircle className="w-20 h-20 text-red-500 animate-pulse" />
          <h1 className="text-4xl sm:text-5xl font-extrabold text-red-600">
            Payment Failed
          </h1>
          <p className="text-gray-700 text-lg sm:text-xl">
            Oops! Something went wrong with your payment.
          </p>
          <p className="text-gray-500 text-sm sm:text-base">
            Please try again or contact support if the problem persists.
          </p>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => router.push("/cart")}
              className="px-8 py-3 bg-pink-600 text-white rounded-3xl font-bold hover:bg-pink-700 transition transform hover:scale-105 shadow-md"
            >
              Try Again
            </button>
            <button
              onClick={() => router.push("/")}
              className="px-8 py-3 bg-gray-200 text-gray-800 rounded-3xl font-semibold hover:bg-gray-300 transition"
            >
              Go to Home
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FailedPage;
