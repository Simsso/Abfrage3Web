import { onAuthStateChanged, signOut as firebaseSignOut, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ApiError, apiFetch } from "../lib/api";
import { auth } from "../lib/firebase";
import type { AppUser } from "../types";

type SignInBlockedReason = "not_invited" | "account_deleted";

interface AuthContextValue {
  firebaseUser: User | null;
  appUser: AppUser | null;
  loading: boolean;
  // Set when a Firebase identity authenticated successfully but couldn't
  // get an app profile — either the email isn't on the invite allowlist
  // (server/src/data/allowlist.ts) or it belongs to a deleted account.
  signInBlocked: { email: string; reason: SignInBlockedReason } | null;
  signOut: () => Promise<void>;
  // Lets mutations (e.g. settings updates) push a fresh user profile into
  // context directly, without another round trip to /auth/session.
  setAppUser: (user: AppUser) => void;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  appUser: null,
  loading: true,
  signInBlocked: null,
  signOut: async () => {},
  setAppUser: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [signInBlocked, setSignInBlocked] = useState<AuthContextValue["signInBlocked"]>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      setFirebaseUser(nextUser);
      setAppUser(null);
      setSignInBlocked(null);

      if (!nextUser) {
        setLoading(false);
        return;
      }

      try {
        const user = await apiFetch<AppUser>("/auth/session", { method: "POST" });
        setAppUser(user);
      } catch (err) {
        if (err instanceof ApiError && err.status === 403) {
          const reason: SignInBlockedReason =
            err.message === "account_deleted" ? "account_deleted" : "not_invited";
          setSignInBlocked({ email: nextUser.email ?? "", reason });
          await firebaseSignOut(auth);
        } else {
          throw err;
        }
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{ firebaseUser, appUser, loading, signInBlocked, signOut, setAppUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
