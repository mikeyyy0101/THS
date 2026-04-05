"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import Header from "../components/HeaderShop";
import Footer from "../components/Footer";
import CartItemCard from "../components/cartProducts";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const auth = getAuth();
  const router = useRouter();

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
    });
    return () => unsubscribe();
  }, [auth]);

  // Fetch cart
  useEffect(() => {
    async function fetchCart() {
      if (!currentUser) {
        setCart([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const token = await currentUser.getIdToken();
        const res = await fetch(`${API_BASE}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();

        // Ensure all items have a valid product
        const filteredData = data.filter((item) => item.product?._id);
        setCart(filteredData);
      } catch (err) {
        console.error("Error fetching cart:", err);
        toast.error("Cannot fetch cart");
      } finally {
        setLoading(false);
      }
    }

    fetchCart();
  }, [currentUser]);

 const handleCheckout = async () => {
  if (cart.length === 0) return toast.error("Your cart is empty");

  try {
    const backendCart = cart.map((item) => ({
      product: item.product?._id, // must be a valid ID
      size: item.size || null,
      quantity: item.quantity || 1,
      unitPrice:
        item.product?.discountedPrice ??
        item.product?.originalPrice ??
        item.price ??
        0,
    }));

    if (!currentUser) return toast.error("You must be logged in to checkout");
    const token = await currentUser.getIdToken();

    // Send userId in request body
    const res = await fetch(`${API_BASE}/api/payment/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        userId: currentUser.uid, // ✅ add this
        cart: backendCart,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText);
    }

    const data = await res.json();

    if (!data?.orderId) throw new Error("No order ID returned");

    toast.success("Redirecting to payment...", { autoClose: 1000 });
    router.push(`/payment/${data.orderId}`);
  } catch (err) {
    console.error("Checkout error:", err);
    toast.error(err.message || "Failed to initiate payment");
  }
};


  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-pink-50 via-white to-pink-100">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto p-6 sm:p-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">
          Your Cart
        </h1>

        {loading ? (
          <p className="text-gray-600 text-lg text-center py-10">
            Loading cart...
          </p>
        ) : cart.length === 0 ? (
          <p className="text-gray-600 text-lg text-center py-10">
            Your cart is empty.
          </p>
        ) : (
          <>
            <ul className="space-y-6">
              {cart.map((item, i) => (
                <CartItemCard
                  key={i}
                  product={item.product}
                  item={item}
                  priceToShow={
                    item.product?.discountedPrice ??
                    item.product?.originalPrice ??
                    item.price ??
                    0
                  }
                  handleAddToCart={() => {}}
                  handleRemove={() => {}}
                  setCart={setCart}
                  currentUser={currentUser}
                />
              ))}
            </ul>

            <div className="mt-10 flex justify-end items-center border-t pt-6">
              <button
                onClick={handleCheckout}
                className="px-6 py-3 cursor-pointer bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-bold transition"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
}
