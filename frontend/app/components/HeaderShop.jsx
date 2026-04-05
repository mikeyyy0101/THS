"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingCart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const pathname = usePathname(); // Get current route
  const { currentUser, setCurrentUser } = useAuth();

  const toggleDropdown = () => setUserDropdown(!userDropdown);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      localStorage.removeItem("user");
      setUserDropdown(false);
      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const getInitial = (user) => {
    if (!user) return "";
    if (user.name) return user.name.charAt(0).toUpperCase();
    return user.email.charAt(0).toUpperCase();
  };

  // Determine which link to show dynamically
  const isOnProductsPage = pathname === "/products";
  const isOnShopPage = pathname === "/shop";
  const dynamicLink = isOnProductsPage
    ? { href: "/shop", label: "Shop" }
    : { href: "/products", label: "Products" };

  return (
    <header className="w-full flex justify-between items-center px-8 py-6 relative bg-white shadow-sm z-50 font-poppins">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-3"
      >
        <Link href="/">
          <Image
            className="rounded-full"
            src="/hopestore.jpg"
            alt="HOPESTORE Logo"
            width={50}
            height={50}
          />
        </Link>
        <span className="text-2xl sm:text-3xl font-extrabold text-pink-700 tracking-wide drop-shadow-md">
          HOPESTORE
        </span>
      </motion.div>

      {/* Desktop Nav */}
      <nav className="hidden sm:flex gap-6 items-center">
        <Link
          href={dynamicLink.href}
          className="text-gray-700 font-semibold text-lg sm:text-xl hover:text-pink-600 transition-all duration-300 drop-shadow-sm"
        >
          {dynamicLink.label}
        </Link>

        <Link
          href="/cart"
          className="flex items-center gap-1 text-gray-700 font-semibold text-lg sm:text-xl hover:text-pink-600 transition-all duration-300 drop-shadow-sm"
        >
          <ShoppingCart size={20} /> Cart
        </Link>

        {currentUser ? (
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-red-500/50 text-white font-bold cursor-pointer hover:bg-red-600 transition-all duration-300 shadow-md text-lg"
            >
              {getInitial(currentUser)}
            </button>

            {userDropdown && (
              <div className="absolute right-0 mt-2 w-44 bg-white shadow-xl rounded-lg border border-gray-200 z-50 flex flex-col">
                <Link
                  href="/orders"
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-pink-50 hover:text-pink-600 font-medium transition-all"
                  onClick={() => setUserDropdown(false)}
                >
                  Your Orders
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-pink-50 hover:text-red-600 font-medium transition-all"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="px-3 py-1 bg-rose-900/60 text-white rounded-md font-semibold shadow-md hover:bg-rose-900 transition-all"
          >
            Login
          </Link>
        )}
      </nav>

      {/* Mobile Hamburger */}
      <button
        className="sm:hidden text-gray-700 cursor-pointer"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Mobile Menu */}
      {menuOpen && (
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute top-full left-0 w-full bg-white shadow-lg flex flex-col items-center py-6 gap-4 text-gray-700 font-medium sm:hidden z-50"
        >
          <Link
            href={dynamicLink.href}
            className="text-gray-700 font-semibold text-lg hover:text-pink-600 transition-all duration-300"
            onClick={() => setMenuOpen(false)}
          >
            {dynamicLink.label}
          </Link>

          <Link
            href="/cart"
            className="flex items-center gap-1 text-gray-700 font-semibold text-lg hover:text-pink-600 transition-all duration-300"
            onClick={() => setMenuOpen(false)}
          >
            <ShoppingCart size={20} /> Cart
          </Link>

          {currentUser ? (
            <div className="flex flex-col items-center mt-4 gap-2 cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-red-500/50 text-white flex items-center justify-center font-bold text-lg hover:bg-red-600 transition-all shadow-md">
                {getInitial(currentUser)}
              </div>
              <span className="font-medium text-gray-700">{currentUser.displayName || currentUser.email}</span>
              <Link
                href="/orders"
                className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600 w-full text-center font-medium transition-all"
                onClick={() => setMenuOpen(false)}
              >
                Your Orders
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 w-full mt-1 font-medium transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 bg-rose-900/60 text-white rounded font-semibold shadow-md hover:bg-rose-900 transition-all"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
          )}
        </motion.nav>
      )}
    </header>
  );
}
