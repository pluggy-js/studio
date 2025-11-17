// src/lib/firebase.ts

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBCOYmjnsaJAKbsvP-0tD9_dWWigy9bXVc",
  authDomain: "edsafest-trivia-copy-657-f3bb7.firebaseapp.com",
  projectId: "edsafest-trivia-copy-657-f3bb7",
  storageBucket: "edsafest-trivia-copy-657-f3bb7.firebasestorage.app",
  messagingSenderId: "846545090052",
  appId: "1:846545090052:web:4e97d5d2e5d9f50c15e751"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
