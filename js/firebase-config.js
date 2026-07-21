import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-analytics.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAlCZlhSv9klt4NU5kQutxRpvsI_XAR0iQ",
  authDomain: "nadia-bronze-moda-praia.firebaseapp.com",
  projectId: "nadia-bronze-moda-praia",
  storageBucket: "nadia-bronze-moda-praia.firebasestorage.app",
  messagingSenderId: "386402253217",
  appId: "1:386402253217:web:68d43a7c54753c6fce33e0",
  measurementId: "G-HX18R5T87F"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

window.firebaseApp = app;
window.firebaseDB = db;
window.firebaseAuth = auth;
window.firebaseStorage = storage;

export {
  app, db, auth, storage, analytics,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  ref, uploadBytes, getDownloadURL
};
