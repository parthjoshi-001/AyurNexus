import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCF0_jyicJ_hiiF7vFLS6cmLxLNP8QheCI",
  authDomain: "ayurnexus-31e56.firebaseapp.com",
  projectId: "ayurnexus-31e56",
  storageBucket: "ayurnexus-31e56.firebasestorage.app",
  messagingSenderId: "153420657294",
  appId: "1:153420657294:web:f76dc58694159f02a90fdf",
  measurementId: "G-H3R9EPK6CH"
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize analytics safely in browser environment
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      getAnalytics(app);
    }
  }).catch(() => {});
}
