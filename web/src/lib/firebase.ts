import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";

// Real config is injected at build time via Vite env vars once a Firebase
// project exists (see .env.production, not yet created). Until then, these
// placeholder values are fine because the emulator doesn't validate them.
//
// Firestore itself is never accessed from the client (see firestore.rules —
// deny-all) — only Auth runs here, to obtain the ID token that's sent to the
// backend, which is the sole Firestore reader/writer via the Admin SDK.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "demo-api-key",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "demo-abfrage3.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "demo-abfrage3",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

if (import.meta.env.DEV) {
  connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
}
