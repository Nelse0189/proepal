import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  initializeAuth,
  type Auth,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getFunctions, type Functions } from "firebase/functions";
import { getStorage, type FirebaseStorage } from "firebase/storage";

function readEnv(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  return typeof value === "string" ? value : "";
}

/** Trim .env values and strip accidental quotes / protocol from authDomain. */
function normalizeConfigValue(raw: string): string {
  let s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function normalizeAuthDomain(raw: string): string {
  let host = normalizeConfigValue(raw).replace(/^https?:\/\//i, "");
  const slash = host.indexOf("/");
  if (slash !== -1) host = host.slice(0, slash);
  return host.trim();
}

const measurementId = normalizeConfigValue(readEnv("VITE_FIREBASE_MEASUREMENT_ID"));

const firebaseConfig = {
  apiKey: normalizeConfigValue(readEnv("VITE_FIREBASE_API_KEY")),
  authDomain: normalizeAuthDomain(readEnv("VITE_FIREBASE_AUTH_DOMAIN")),
  projectId: normalizeConfigValue(readEnv("VITE_FIREBASE_PROJECT_ID")),
  storageBucket: normalizeConfigValue(readEnv("VITE_FIREBASE_STORAGE_BUCKET")),
  messagingSenderId: normalizeConfigValue(readEnv("VITE_FIREBASE_MESSAGING_SENDER_ID")),
  appId: normalizeConfigValue(readEnv("VITE_FIREBASE_APP_ID")),
  ...(measurementId ? { measurementId } : {}),
};

let analyticsInitStarted = false;

function initAnalytics(appInstance: FirebaseApp): void {
  if (analyticsInitStarted || typeof window === "undefined") return;
  analyticsInitStarted = true;
  void isSupported()
    .then((supported) => {
      if (!supported) return;
      try {
        getAnalytics(appInstance);
      } catch (e) {
        console.warn("[firebase] Analytics not initialized:", e);
      }
    })
    .catch(() => {
      /* ignore */
    });
}

export const firebaseReady = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let functions: Functions | null = null;
let storage: FirebaseStorage | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!firebaseReady) {
    throw new Error(
      "Firebase is not configured. Copy .env.example to .env and add your web app keys.",
    );
  }
  if (!app) {
    app = initializeApp(firebaseConfig);
    initAnalytics(app);
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    const appInstance = getFirebaseApp();
    try {
      auth = initializeAuth(appInstance, {
        persistence: browserLocalPersistence,
        popupRedirectResolver: browserPopupRedirectResolver,
      });
    } catch {
      auth = getAuth(appInstance);
    }
  }
  return auth;
}

export function getFirestoreDb(): Firestore {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (!storage) {
    storage = getStorage(getFirebaseApp());
  }
  return storage;
}

export function getFirebaseFunctions(): Functions {
  const region =
    typeof import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION === "string" &&
    import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION.trim() !== ""
      ? import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION.trim()
      : "us-central1";
  if (!functions) {
    functions = getFunctions(getFirebaseApp(), region);
  }
  return functions;
}
