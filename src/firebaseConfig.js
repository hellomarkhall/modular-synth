// src/firebaseConfig.js

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// In the Canvas environment, __firebase_config is a global variable.
// We parse it here to use it.
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      // Default placeholder config for local development outside Canvas
      // IMPORTANT: Replace with your actual Firebase project configuration if developing locally
  apiKey: "placeholder",
  authDomain: "placeholder.firebaseapp.com",
  projectId: "placeholder",
  storageBucket: "placeholder.firebasestorage.app",
  messagingSenderId: "placeholder",
  appId: "placeholder"
    };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore and get a reference to the service
const db = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);

// Export db and auth directly for use in other components
export { db, auth };

export default firebaseConfig;
