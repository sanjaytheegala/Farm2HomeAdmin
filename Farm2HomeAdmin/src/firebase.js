import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGMtcNKYtFdSaMSiXVyHh9xMKs1N5RKL4",
  authDomain: "farm2home-4a7a2.firebaseapp.com",
  databaseURL: "https://farm2home-4a7a2-default-rtdb.firebaseio.com",
  projectId: "farm2home-4a7a2",
  storageBucket: "farm2home-4a7a2.firebasestorage.app",
  messagingSenderId: "343445973692",
  appId: "1:343445973692:web:c1a5b3000f32b50268feb9"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);