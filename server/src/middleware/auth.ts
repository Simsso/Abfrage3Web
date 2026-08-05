import type { DecodedIdToken } from "firebase-admin/auth";
import type { NextFunction, Request, Response } from "express";
import { auth } from "../firebase.js";
import { findUserByFirebaseUid } from "../data/users.js";
import type { AppUser } from "../types.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      appUser?: AppUser;
      decodedToken?: DecodedIdToken;
    }
  }
}

async function verifyBearerToken(req: Request): Promise<DecodedIdToken | null> {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length);
  try {
    return await auth.verifyIdToken(token);
  } catch {
    return null;
  }
}

// Verifies the Firebase ID token and requires an app profile to already
// exist (created via POST /api/auth/session). Used on every route except
// the auth routes themselves, since a Firebase identity alone doesn't imply
// allowlist-gated app access.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    res.status(401).json({ status: "error", data: "invalid or missing session" });
    return;
  }
  const appUser = await findUserByFirebaseUid(decoded.uid);
  if (!appUser) {
    res.status(403).json({ status: "error", data: "no app account for this session" });
    return;
  }
  req.decodedToken = decoded;
  req.appUser = appUser;
  next();
}

// Verifies the token but does not require an app profile yet — used only by
// POST /api/auth/session, which is what creates that profile.
export async function requireFirebaseAuth(req: Request, res: Response, next: NextFunction) {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    res.status(401).json({ status: "error", data: "invalid or missing session" });
    return;
  }
  req.decodedToken = decoded;
  next();
}
