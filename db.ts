
import { initializeApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';

// ------------------------------------------------------------------
// FIREBASE CONFIGURATION
// ------------------------------------------------------------------
// INSTRUCTIONS:
// 1. Go to console.firebase.google.com
// 2. Create a project and add a Web App
// 3. Paste the keys below to enable Cloud Sync.
// ------------------------------------------------------------------

const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let app;
let db: Firestore | null = null;
let isFirebaseInitialized = false;

// Check if keys are actually set (not the placeholders)
const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY_HERE" && 
                     !firebaseConfig.apiKey.includes("YOUR_");

if (isConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    isFirebaseInitialized = true;
    console.log("✅ Firebase Cloud Database Connected");
  } catch (error) {
    console.error("❌ Firebase Initialization Error:", error);
  }
} else {
  console.log("⚠️ Firebase keys missing. Running in LOCAL SIMULATION MODE (Tabs will sync via LocalStorage).");
}

export { db, isFirebaseInitialized };
