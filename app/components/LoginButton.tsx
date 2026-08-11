"use client";

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";

export function LoginButton() {
  async function handleLogin() {
    try {
      const result = await signInWithEmailAndPassword(
        auth,
        "test@example.com",
        "Test123456!"
      );

      console.log("Logged in user:", result.user.uid);
    } catch (error) {
      console.error("Login failed:", error);
    }
  }

  return (
    <button
      onClick={handleLogin}
      className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
    >
      Sign in
    </button>
  );
}
