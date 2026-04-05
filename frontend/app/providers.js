"use client";

import { Provider as ReduxProvider, useDispatch } from "react-redux";
import { useEffect } from "react";
import { store } from "./redux/store";
import { AuthProvider } from "./context/AuthContext";
import { auth } from "./firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { setCurrentUser, clearCurrentUser } from "../app/redux/slices/authSlice";

// Component to handle Firebase auth state and sync with Redux
function AuthListener({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        dispatch(setCurrentUser(user));
      } else {
        dispatch(clearCurrentUser());
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  return children;
}

// Main provider wrapping Redux + AuthContext + Firebase listener
export default function Providers({ children }) {
  return (
    <ReduxProvider store={store}>
      <AuthProvider>
        <AuthListener>{children}</AuthListener>
      </AuthProvider>
    </ReduxProvider>
  );
}
