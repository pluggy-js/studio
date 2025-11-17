// src/lib/firebase.ts

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDQzGyK7fdNVzowmf_48LZKpsjn3zPtEMY",
  authDomain: "ed-fiesta-app.firebaseapp.com",
  projectId: "ed-fiesta-app",
  storageBucket: "ed-fiesta-app.firebasestorage.app",
  messagingSenderId: "195953170468",
  appId: "1:195953170468:web:51e056c35959aac23d60b1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
