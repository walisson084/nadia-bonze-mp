import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEP4GrAr1HCFyujJ_jrfJuDa9KSo8JV34",
  authDomain: "nadia-bronze-mp.firebaseapp.com",
  projectId: "nadia-bronze-mp",
  storageBucket: "nadia-bronze-mp.firebasestorage.app",
  messagingSenderId: "13597471035",
  appId: "1:13597471035:web:3418cc3c349992fad8532e",
  measurementId: "G-0PZZ31TX63"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);