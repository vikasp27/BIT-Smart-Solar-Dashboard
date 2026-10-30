import { initializeApp, getApps, getApp } from '@firebase/app';
import { getDatabase } from '@firebase/database';
import { getAuth } from '@firebase/auth';

/**
 * Firebase Realtime Database Configuration.
 * Loads values from Vite environment variables (.env).
 * Private credentials and service keys are never exposed.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.databaseURL &&
    firebaseConfig.projectId &&
    !firebaseConfig.databaseURL.includes('YOUR_') &&
    !firebaseConfig.apiKey.includes('YOUR_')
  );
}

let app = null;
let db = null;
let auth = null;
let initError = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    db = getDatabase(app);
    auth = getAuth(app);
  } catch (err) {
    console.error('Failed to initialize Firebase Realtime Database:', err);
    initError = err;
  }
} else {
  console.warn(
    'Firebase environment variables not fully configured. Please inspect .env.example and populate .env with valid credentials.'
  );
}

export { app, db, auth, firebaseConfig, initError };
