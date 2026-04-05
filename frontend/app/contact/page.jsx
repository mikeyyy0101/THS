"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill out all fields");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Message sent successfully!");
        setFormData({ name: "", email: "", message: "" });
      } else {
        toast.error(data.error || "Something went wrong");
      }
    } catch (error) {
      toast.error("Server error, please try again later!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 bg-gradient-to-b from-pink-50 to-white flex flex-col items-center px-6 py-16 md:px-20">
        <ToastContainer position="top-center" autoClose={3000} hideProgressBar={false} theme="colored" />

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-extrabold text-pink-700 mb-6 text-center font-[Poppins]"
        >
          Get in Touch 💬
        </motion.h1>

        <p className="text-gray-600 text-center max-w-2xl mb-12 font-[Inter] text-lg">
          Have a question, concern, or just want to say hi? Our team at{" "}
          <span className="font-semibold text-pink-600">HOPESTORE</span> is here to help.
        </p>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          {[
            { icon: <Mail className="w-10 h-10 text-pink-600 mx-auto mb-4" />, title: "Email Us", detail: "support@hopestore.in" },
            { icon: <Phone className="w-10 h-10 text-pink-600 mx-auto mb-4" />, title: "Call Us", detail: "+91 98765 43210" },
            { icon: <MapPin className="w-10 h-10 text-pink-600 mx-auto mb-4" />, title: "Visit Us", detail: "Thane West, Maharashtra – 400601" },
          ].map((card, idx) => (
            <motion.div
              key={idx}
              className="bg-white shadow-lg rounded-3xl p-8 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
              whileHover={{ y: -5 }}
            >
              {card.icon}
              <h3 className="font-semibold text-xl text-gray-800 mb-2">{card.title}</h3>
              <p className="text-gray-500 text-sm text-center">{card.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Contact Form */}
        <motion.div
          className="mt-16 w-full max-w-3xl bg-white p-10 rounded-3xl shadow-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl font-bold text-pink-700 mb-8 text-center font-[Poppins]">
            Send Us a Message ✉️
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-6">
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your Name"
              className="border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-pink-400 outline-none placeholder-pink-300 text-gray-700"
            />
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Your Email"
              className="border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-pink-400 outline-none placeholder-pink-300 text-gray-700"
            />
            <textarea
              name="message"
              rows="5"
              value={formData.message}
              onChange={handleChange}
              placeholder="Your Message"
              className="border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-pink-400 outline-none resize-none placeholder-pink-300 text-gray-700"
            ></textarea>

            <button
              type="submit"
              disabled={loading}
              className={`bg-pink-600 text-white font-semibold py-4 rounded-xl transition-all duration-300 ${
                loading ? "opacity-60 cursor-not-allowed" : "hover:bg-pink-700"
              }`}
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
