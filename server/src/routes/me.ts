import { Router } from "express";
import { z } from "zod";
import { hashLegacyPassword, verifyLegacyPassword } from "../lib/legacyPassword.js";
import { requireAuth } from "../middleware/auth.js";
import { deactivateAccount, toPublicUser, updateLegacyPassword, updateProfile } from "../data/users.js";

export const meRouter = Router();
meRouter.use(requireAuth);

const profileSchema = z.object({
  firstname: z.string().min(1).max(100).optional(),
  lastname: z.string().min(1).max(100).optional(),
  newsletterEnabled: z.boolean().optional(),
});

meRouter.patch("/", async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  await updateProfile(req.appUser!.userId, parsed.data);
  res.json({ status: "success", data: toPublicUser({ ...req.appUser!, ...parsed.data }) });
});

const passwordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(4).max(20),
});

// Only legacy (migrated) accounts have a password at all — new signups are
// Google-only, so this route is meaningless (and rejected) for them.
meRouter.post("/password", async (req, res) => {
  const user = req.appUser!;
  if (user.legacySalt === undefined || user.legacyPasswordHash === undefined) {
    res.status(400).json({ status: "error", data: "this account has no password to change" });
    return;
  }
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  if (!verifyLegacyPassword(user.legacySalt, parsed.data.oldPassword, user.legacyPasswordHash)) {
    res.status(401).json({ status: "error", data: "wrong current password" });
    return;
  }
  const newSalt = Math.floor(Math.random() * 999999999);
  const newHash = hashLegacyPassword(newSalt, parsed.data.newPassword);
  await updateLegacyPassword(user.userId, newSalt, newHash);
  res.json({ status: "success", data: 1 });
});

const deleteSchema = z.object({ password: z.string().optional() });

meRouter.delete("/", async (req, res) => {
  const user = req.appUser!;
  const parsed = deleteSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }

  // Legacy accounts require password confirmation, matching the old app.
  // Google accounts have no password here — their live Firebase session is
  // the confirmation.
  if (user.legacySalt !== undefined && user.legacyPasswordHash !== undefined) {
    if (
      !parsed.data.password ||
      !verifyLegacyPassword(user.legacySalt, parsed.data.password, user.legacyPasswordHash)
    ) {
      res.status(401).json({ status: "error", data: "wrong password" });
      return;
    }
  }

  await deactivateAccount(user.userId);
  res.json({ status: "success", data: 1 });
});
