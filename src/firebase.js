import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGkFnnCvHWHDUL4H0XjgLvjIA6LBSO5w4",
  authDomain: "daily-sadhana-report.firebaseapp.com",
  projectId: "daily-sadhana-report",
  storageBucket: "daily-sadhana-report.firebasestorage.app",
  messagingSenderId: "337349635255",
  appId: "1:337349635255:web:a87d282a31ae9e61a9b132"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);