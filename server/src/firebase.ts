import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// In production (Cloud Run) this picks up Application Default Credentials
// and the project ID from the environment automatically. In development,
// FIRESTORE_EMULATOR_HOST / FIREBASE_AUTH_EMULATOR_HOST (set in
// server/package.json's "dev" script) redirect these clients to the local
// Firebase emulators instead of real GCP services.
const app = getApps()[0] ?? initializeApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
