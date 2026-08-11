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
    <button onClick={handleLogin}>
      Login
    </button>
  );
}