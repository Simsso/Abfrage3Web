import { Router } from "express";
import { z } from "zod";
import { auth } from "../firebase.js";
import { isAllowlisted } from "../data/allowlist.js";
import {
  createUser,
  findAnyUserByFirebaseUid,
  findUserByEmail,
  findUserByFirebaseUid,
  recordLogin,
  toPublicUser,
} from "../data/users.js";
import { requireFirebaseAuth } from "../middleware/auth.js";
import { verifyLegacyPassword } from "../lib/legacyPassword.js";

export const authRouter = Router();

// Called once by the frontend right after Firebase Auth resolves a signed-in
// user (Google popup, or exchanging a legacy-login custom token). Creates
// the app-level user profile on first contact — gated by the allowlist —
// and records the login timestamp on every call.
authRouter.post("/session", requireFirebaseAuth, async (req, res) => {
  const decoded = req.decodedToken!;
  let appUser = await findUserByFirebaseUid(decoded.uid);

  if (!appUser) {
    const existingInactive = await findAnyUserByFirebaseUid(decoded.uid);
    if (existingInactive) {
      // This uid belongs to a deleted account — never silently re-provision
      // it just because the caller still holds a valid Firebase session.
      res.status(403).json({ status: "error", data: "account_deleted" });
      return;
    }

    const email = decoded.email;
    if (!email) {
      res.status(400).json({ status: "error", data: "no email on this identity" });
      return;
    }
    if (!(await isAllowlisted(email))) {
      res.status(403).json({ status: "error", data: "not_invited" });
      return;
    }
    const [firstname, ...rest] = (decoded.name ?? email).split(" ");
    appUser = await createUser({
      firebaseUid: decoded.uid,
      email,
      firstname: firstname || email,
      lastname: rest.join(" "),
    });
  } else {
    await recordLogin(appUser.userId);
  }

  res.json({ status: "success", data: toPublicUser(appUser) });
});

const legacyLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Bridges the legacy sha1(salt+password) accounts (migrated from MySQL)
// into Firebase Auth: verify the old hash, then mint a custom token for a
// Firebase uid equal to this user's stable app userId (set to match at
// migration time — see scripts/migrate-mysql-to-firestore.ts), so the same
// firebaseUid-lookup path in requireAuth/session works for both legacy and
// Google-sign-in users without any special-casing.
authRouter.post("/legacy-login", async (req, res) => {
  const parsed = legacyLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const { email, password } = parsed.data;

  const user = await findUserByEmail(email);
  if (!user || user.legacySalt === undefined || user.legacyPasswordHash === undefined) {
    res.status(401).json({ status: "error", data: "wrong email or password" });
    return;
  }
  if (!verifyLegacyPassword(user.legacySalt, password, user.legacyPasswordHash)) {
    res.status(401).json({ status: "error", data: "wrong email or password" });
    return;
  }

  const customToken = await auth.createCustomToken(user.firebaseUid);
  res.json({ status: "success", data: { customToken } });
});
