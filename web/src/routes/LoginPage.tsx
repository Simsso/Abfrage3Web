import { GoogleAuthProvider, signInWithCustomToken, signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Box, BoxBody, BoxHead } from "../components/Box";
import Spinner from "../components/Spinner";
import { apiFetch } from "../lib/api";
import { auth } from "../lib/firebase";
import Tour from "./Tour";

export default function LoginPage() {
  const { appUser, loading, signInBlocked } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <Spinner />;
  if (appUser) return <Navigate to="/" replace />;

  async function handleGoogleSignIn() {
    setError(null);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      setError("Google sign-in failed.");
    }
  }

  async function handleLegacyLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { customToken } = await apiFetch<{ customToken: string }>("/auth/legacy-login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await signInWithCustomToken(auth, customToken);
    } catch {
      setError("Wrong email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-inner">
          <img className="logo" src="/logo-color.png" alt="Abfrage3" />
        </div>
      </nav>

      <div className="content-width" style={{ paddingBottom: 40 }}>
        <div className="columns">
          <div className="left-column">
            <Tour />
          </div>

          <div className="right-column">
            {signInBlocked?.reason === "not_invited" && (
              <Box>
                <BoxHead variant="red">Not invited</BoxHead>
                <BoxBody>
                  <p>{signInBlocked.email} isn't invited yet. Ask for an invite and try again.</p>
                </BoxBody>
              </Box>
            )}
            {signInBlocked?.reason === "account_deleted" && (
              <Box>
                <BoxHead variant="red">Account deleted</BoxHead>
                <BoxBody>
                  <p>This account was deleted.</p>
                </BoxBody>
              </Box>
            )}
            {error && (
              <Box>
                <BoxHead variant="red">Failed to log in</BoxHead>
                <BoxBody>
                  <p>{error}</p>
                </BoxBody>
              </Box>
            )}

            <Box>
              <BoxHead>Login</BoxHead>
              <BoxBody>
                <p style={{ marginBottom: 12 }}>
                  <button type="button" onClick={handleGoogleSignIn} style={{ width: "100%" }}>
                    Sign in with Google
                  </button>
                </p>

                <hr />

                <form onSubmit={handleLegacyLogin}>
                  <table className="form-table">
                    <tbody>
                      <tr>
                        <td>Email address</td>
                        <td>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </td>
                      </tr>
                      <tr>
                        <td>Password</td>
                        <td>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <button type="submit" disabled={submitting}>
                            {submitting ? "Signing in..." : "Login"}
                          </button>
                        </td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </form>
              </BoxBody>
            </Box>
          </div>
        </div>
      </div>
    </div>
  );
}
