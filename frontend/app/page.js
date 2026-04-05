"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Header from "./components/Header";
import Footer from "./components/Footer";
import FirebaseAuthSync from "@/firebaseAuthSync/firebaseAuthSync";

// Motion variants
const heroTextVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8 } },
};
const heroImageVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1 } },
};
const featureVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const features = [
  { title: "Affordable", desc: "Premium quality without breaking the bank." },
  { title: "Aesthetic", desc: "Beautiful, unique designs for every mood." },
  { title: "Sustainable", desc: "Made with love and care for our planet." },
];

export default function Home() {
  return (
    <div className="bg-gradient-to-b from-pink-50 via-white to-pink-100 min-h-screen flex flex-col font-sans">
      <Header />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col-reverse md:flex-row items-center justify-center px-4 sm:px-8 lg:px-16 xl:px-24 gap-10 md:gap-16 lg:gap-24 py-12 md:py-24">
        <motion.div
          variants={heroTextVariants}
          initial="hidden"
          animate="visible"
          className="max-w-full sm:max-w-md md:max-w-lg lg:max-w-xl text-center md:text-left"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-snug md:leading-tight text-gray-900 drop-shadow-md">
            Shop with <span className="text-pink-600">Hope</span>,  
            Wear with <span className="text-pink-700">Love</span>.
          </h1>
          <p className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-gray-600 leading-relaxed">
            Discover our handpicked, affordable, and aesthetic collection.  
            At HOPESTORE, every piece tells a story of creativity and love.
          </p>
         <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-5 justify-center md:justify-start w-full max-w-md mx-auto sm:mx-0">
  {/* Shop Now Button */}
  <motion.div
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="flex-1 sm:flex-none"
  >
    <Link
      href="/shop"
      className="block w-full sm:w-auto text-center px-5 sm:px-6 py-3 sm:py-3 rounded-full bg-pink-600 text-white font-semibold shadow-md hover:bg-pink-700 transition-all duration-200"
    >
      Shop Now
    </Link>
  </motion.div>

  {/* Learn More Button */}
  <motion.div
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="flex-1 sm:flex-none"
  >
    <Link
      href="/about"
      className="block w-full sm:w-auto text-center px-5 sm:px-6 py-3 sm:py-3 rounded-full border border-pink-600 text-pink-600 font-semibold hover:bg-pink-50 transition-all duration-200"
    >
      Learn More
    </Link>
  </motion.div>
</div>

        </motion.div>

        <motion.div
          variants={heroImageVariants}
          initial="hidden"
          animate="visible"
          className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-[420px] lg:h-[420px] mx-auto md:mx-0"
        >
          <Image
            src="/hopestore.jpg"
            alt="Hopestore Hero"
            fill
            priority
            quality={80}
            className="object-cover rounded-2xl shadow-xl"
          />
        </motion.div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-12 md:py-20 px-4 sm:px-8 lg:px-16 text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-8 md:mb-12">
          Why Choose HOPESTORE?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 max-w-6xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              variants={featureVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ scale: 1.05, boxShadow: "0 15px 25px rgba(236,72,153,0.3)" }}
              className="bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-gray-100 transition"
            >
              <h3 className="text-lg sm:text-xl font-semibold text-pink-700">{feature.title}</h3>
              <p className="text-gray-600 mt-2 sm:mt-3 text-sm sm:text-base">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
      <FirebaseAuthSync />
    </div>
  );
}
