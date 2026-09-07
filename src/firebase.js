import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyA6HnjI7JIxY56ZhjznKkR4OX2Za-aXSqU",
  authDomain: "medicare-95dbe.firebaseapp.com",
  projectId: "medicare-95dbe",
  storageBucket: "medicare-95dbe.firebasestorage.app",
  messagingSenderId: "881148477635",
  appId: "1:881148477635:web:e53e5a8011fd2b0b98e276",
  measurementId: "G-50YVNCX2B4"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };
