import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Firebase web configuration identifies the project; it is not an admin secret.
const firebaseConfig = {
  apiKey: "AIzaSyClQHCBt7KR9uO8bfuOG6W1wkQOvjksCUI",
  authDomain: "polyglot-8b297.firebaseapp.com",
  projectId: "polyglot-8b297",
  storageBucket: "polyglot-8b297.firebasestorage.app",
  messagingSenderId: "748468674891",
  appId: "1:748468674891:web:b558912194f5d7c77748ce",
  measurementId: "G-Y9WQZR5WE5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
