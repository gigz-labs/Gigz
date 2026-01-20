// Use Firebase compat API for better React Native support
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDZ9R5kTnPDWdmcJAcnaxpuffYdu-peyhs",
  authDomain: "gigz-bb394.firebaseapp.com",
  projectId: "gigz-bb394",
  storageBucket: "gigz-bb394.firebasestorage.app",
  messagingSenderId: "989468789161",
  appId: "1:989468789161:web:5098df56d1920e03f01cb8",
  measurementId: "G-GVZHEYK28J",
};

// Initialize Firebase using compat API
if (!firebase.apps.length) {
  console.log('[Firebase] Initializing Firebase with compat API...');
  firebase.initializeApp(firebaseConfig);
  console.log('[Firebase] Firebase initialized successfully');
} else {
  console.log('[Firebase] Using existing Firebase app');
}

console.log('[Firebase] Getting auth, firestore, and storage instances...');
export const auth = firebase.auth();
export const db = firebase.firestore();
export const storage = firebase.storage();
console.log('[Firebase] Auth, Firestore, and Storage ready');

// Keep this function for backwards compatibility, but it's now a no-op
export function initializeFirebase() {
  // Initialization already happened above
}

export const GOOGLE_MAPS_API_KEY = "AIzaSyDp7etYQ1haSNhXvEGz3wiuFeopHytqy0w";
