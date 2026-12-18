import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import axios from "axios";
import { auth } from "../config/firebase";

const BASE_URL = import.meta.env.VITE_BASE_URL;

async function exchangeGoogleToken(user, loadUser, navigate) {
  const token = await user.getIdToken();
  await axios.post(
    `${BASE_URL}/api/auth/google`,
    { token },
    { withCredentials: true }
  );
  await loadUser();
  navigate("/");
}

/**
 * Signs in with Google popup, falling back to redirect when popups are blocked.
 */
export async function signInWithGoogle({ loadUser, navigate, onError }) {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    await exchangeGoogleToken(result.user, loadUser, navigate);
  } catch (error) {
    if (error?.code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return;
    }
    if (error?.code !== "auth/popup-closed-by-user") {
      onError?.(error);
    }
  }
}

/**
 * Completes a pending Google redirect sign-in on page load if present.
 */
export async function completeGoogleRedirect({ loadUser, navigate, onError }) {
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      await exchangeGoogleToken(result.user, loadUser, navigate);
    }
  } catch (error) {
    onError?.(error);
  }
}
