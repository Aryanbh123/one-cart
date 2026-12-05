import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AUTH_INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0D9488]/15 transition";

/**
 * Sends an auth POST request to the backend and normalizes API/network errors.
 */
export async function submitAuthRequest(
  endpoint,
  payload,
  fallbackError,
  baseUrl
) {
  try {
    const apiBase = baseUrl || import.meta.env.VITE_API_URL || "";
    const response = await fetch(`${apiBase}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, error: data.message || fallbackError };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error: "Unable to reach the server. Make sure the backend is running.",
    };
  }
}

/**
 * Signs in with Firebase Google Popup and syncs the user session with the backend.
 */
export async function authenticateWithGoogle(baseUrl) {
  try {
    const result = await signInWithPopup(auth, provider);
    const { displayName, email } = result.user;

    if (!email) {
      return {
        ok: false,
        error: "Google account did not return an email address.",
      };
    }

    return await submitAuthRequest(
      "/api/auth/googlelogin",
      {
        name: displayName || email.split("@")[0],
        email,
      },
      "Google authentication failed. Please try again.",
      baseUrl
    );
  } catch (err) {
    if (err?.code === "auth/popup-closed-by-user") {
      return {
        ok: false,
        error: "Google sign-in popup was closed before completing.",
      };
    }
    if (err?.code === "auth/popup-blocked") {
      return {
        ok: false,
        error: "Popup was blocked by your browser. Please allow popups and try again.",
      };
    }
    if (err?.code === "auth/cancelled-popup-request") {
      return { ok: false, error: "Sign-in request was cancelled." };
    }
    return {
      ok: false,
      error: err?.message || "Google authentication failed. Please try again.",
    };
  }
}
