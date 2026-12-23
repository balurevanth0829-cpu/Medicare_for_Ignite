import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuration loaded from Vite environment variables (.env) for medicare-290bc
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const requiredKeys = ["apiKey", "authDomain", "projectId", "appId"];
const missingKeys = requiredKeys.filter((key) => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  console.warn(
    `[Firebase] Missing required environment variable(s) for: ${missingKeys.join(", ")}. Check your .env file.`
  );
}

// Reuse existing app instance during HMR or repeated imports
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Reuse the single app for Authentication, Firestore, and Storage
const auth = getAuth(app);
const db = getFirestore(app);
const storage = firebaseConfig.storageBucket ? getStorage(app) : null;

// Initialize Analytics only when supported in the current browser environment
let analytics = null;
if (typeof window !== "undefined" && firebaseConfig.measurementId) {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics unavailable (e.g., blocked or unsupported environment)
    });
}

export { app, analytics, auth, db, storage };
