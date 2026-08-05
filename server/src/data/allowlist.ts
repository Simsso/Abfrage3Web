import { db } from "../firebase.js";

const allowlist = db.collection("allowlist");

// Signup gate: only emails with a doc here (the original user list plus
// anyone manually invited) may auto-provision an app account. Firebase Auth
// identities can be created freely (Google Sign-In, legacy custom tokens) —
// this is the only place that grants actual app access, which is what stops
// the spam-bot scenario that got open registration disabled in the first
// place.
export async function isAllowlisted(email: string): Promise<boolean> {
  const doc = await allowlist.doc(email.toLowerCase()).get();
  return doc.exists;
}

export async function addToAllowlist(email: string, note?: string): Promise<void> {
  await allowlist.doc(email.toLowerCase()).set({ invitedAt: Date.now(), note: note ?? null });
}
