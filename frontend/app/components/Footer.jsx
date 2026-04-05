"use client";

import React, { useEffect, useState } from "react";
import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa";

export default function Footer() {
  const [year, setYear] = useState(0);

  useEffect(() => {
    setYear(new Date().getFullYear()); // only run on client
  }, []);

  return (
    <footer className="bg-pink-500 text-white py-12 px-6 md:px-20 font-poppins">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
        {/* About Section */}
        <div>
          <h2 className="text-2xl font-serif font-bold mb-3 drop-shadow-md">HOPESTORE</h2>
          <p className="text-sm text-white/90 leading-relaxed">
            Discover our curated collection of products — designed for convenience, style, and quality.
          </p>
          <div className="mt-4">
            <h3 className="text-md font-semibold mb-1">Location</h3>
            <p className="text-sm text-white/80">
              <a href="#" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-pink-100 transition">
                123 Example Street, Thane West, Thane, Maharashtra - 400602
              </a>
            </p>
          </div>
        </div>

        {/* Shop Categories */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Shop</h3>
          <ul className="space-y-2 text-sm">
            {[
              ["Products", "/products"],
              ["Cart", "/cart"],
              ["Deals", "/shop"],
              ["New Arrivals", "/shop"],
            ].map(([label, path]) => (
              <li key={label}>
                <a href={path} className="hover:underline hover:text-pink-100 transition">{label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Service */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Customer Service</h3>
          <ul className="space-y-2 text-sm">
            {[
              ["Contact Us", "/contact"],
              ["Shipping Policy", "/shipping"],
              ["Returns & Exchanges", "/return"],
              ["FAQ", "/FAQ"],
            ].map(([label, path]) => (
              <li key={label}>
                <a href={path} className="hover:underline hover:text-pink-100 transition">{label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter & Socials */}
        <div>
          <p className="font-medium">Sign up for updates, special offers, and new products!</p>
          <br />
          <button
            type="button"
            onClick={() => alert("Subscribed!")}
            className="bg-white text-[#B19A99] px-4 py-2 rounded-md font-semibold hover:bg-pink-100 transition shadow-md"
          >
            Subscribe
          </button>

          <div className="flex gap-4 mt-5 text-white text-xl">
            <a href="https://www.instagram.com/the_hopestore.in" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-pink-200 transition">
              <FaInstagram />
            </a>
            <a href="#" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hover:text-pink-200 transition">
              <FaWhatsapp />
            </a>
            <a href="#" target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-pink-200 transition">
              <FaFacebookF />
            </a>
          </div>
        </div>
      </div>

      <div className="text-center text-sm text-white/70 mt-12">
        © {year} HOPESTORE · Built with ❤️ and creativity.
      </div>
    </footer>
  );
}
