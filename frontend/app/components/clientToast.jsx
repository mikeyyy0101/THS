// components/ClientToast.jsx
"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ClientToast() {
  return <ToastContainer position="top-center" autoClose={1000} hideProgressBar={true} theme="colored" />;
}
