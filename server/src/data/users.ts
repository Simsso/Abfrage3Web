import { db } from "../firebase.js";
import type { AppUser } from "../types.js";

const users = db.collection("users");

// AppUser carries legacySalt/legacyPasswordHash internally so
// legacy-login can verify against it, but those must never leave the
// server — always send this shape in HTTP responses instead of the raw
// AppUser. hasPassword tells the frontend whether to offer a
// change-password form (legacy accounts only) without exposing the hash.
export type PublicAppUser = Omit<AppUser, "legacySalt" | "legacyPasswordHash"> & {
  hasPassword: boolean;
};

export function toPublicUser(user: AppUser): PublicAppUser {
  const { legacySalt: _legacySalt, legacyPasswordHash, ...publicUser } = user;
  return { ...publicUser, hasPassword: legacyPasswordHash !== undefined };
}

function toAppUser(doc: FirebaseFirestore.DocumentSnapshot): AppUser {
  const data = doc.data()!;
  return {
    userId: doc.id,
    firebaseUid: data.firebaseUid,
    email: data.email,
    firstname: data.firstname,
    lastname: data.lastname,
    newsletterEnabled: data.newsletterEnabled ?? false,
    createdAt: data.createdAt,
    lastLoginAt: data.lastLoginAt ?? null,
    previousLoginAt: data.previousLoginAt ?? null,
    active: data.active ?? true,
    ...(data.legacySalt !== undefined ? { legacySalt: data.legacySalt } : {}),
    ...(data.legacyPasswordHash !== undefined
      ? { legacyPasswordHash: data.legacyPasswordHash }
      : {}),
  };
}

// Used for authentication lookups only — deactivated (deleted) accounts
// must not be able to sign in, so they're filtered out here. Historical
// references (friend lists, feed entries) still resolve names via
// getUserById/getSimpleUsersByIds, which are intentionally unfiltered.
export async function findUserByFirebaseUid(firebaseUid: string): Promise<AppUser | null> {
  const snap = await users.where("firebaseUid", "==", firebaseUid).limit(1).get();
  if (snap.empty) return null;
  const user = toAppUser(snap.docs[0]);
  return user.active ? user : null;
}

export async function findUserByEmail(email: string): Promise<AppUser | null> {
  const snap = await users.where("email", "==", email).limit(1).get();
  if (snap.empty) return null;
  const user = toAppUser(snap.docs[0]);
  return user.active ? user : null;
}

// Unfiltered version of findUserByFirebaseUid, used only by POST
// /auth/session to tell "never signed up" apart from "deleted their
// account" — without this, a deleted user's still-valid Firebase session
// would silently re-provision a fresh account on their next /session call
// instead of staying deleted.
export async function findAnyUserByFirebaseUid(firebaseUid: string): Promise<AppUser | null> {
  const snap = await users.where("firebaseUid", "==", firebaseUid).limit(1).get();
  return snap.empty ? null : toAppUser(snap.docs[0]);
}

export async function getUserById(userId: string): Promise<AppUser | null> {
  const doc = await users.doc(userId).get();
  return doc.exists ? toAppUser(doc) : null;
}

export async function createUser(input: {
  firebaseUid: string;
  email: string;
  firstname: string;
  lastname: string;
}): Promise<AppUser> {
  const now = Date.now();
  const ref = await users.add({
    firebaseUid: input.firebaseUid,
    email: input.email,
    firstname: input.firstname,
    lastname: input.lastname,
    newsletterEnabled: false,
    createdAt: now,
    lastLoginAt: now,
    previousLoginAt: null,
    active: true,
  });
  return (await getUserById(ref.id))!;
}

export async function recordLogin(userId: string): Promise<void> {
  const doc = await users.doc(userId).get();
  const current = doc.data();
  await users.doc(userId).update({
    previousLoginAt: current?.lastLoginAt ?? null,
    lastLoginAt: Date.now(),
  });
}

export async function updateProfile(
  userId: string,
  fields: Partial<Pick<AppUser, "firstname" | "lastname" | "newsletterEnabled" | "email">>,
): Promise<void> {
  await users.doc(userId).update(fields);
}

// Only meaningful for migrated legacy accounts (new signups are
// Google-only and have no password stored here at all).
export async function updateLegacyPassword(
  userId: string,
  salt: number,
  passwordHash: string,
): Promise<void> {
  await users.doc(userId).update({ legacySalt: salt, legacyPasswordHash: passwordHash });
}

export async function deactivateAccount(userId: string): Promise<void> {
  await users.doc(userId).update({ active: false });
}

export async function getSimpleUsersByIds(
  userIds: string[],
): Promise<Map<string, { userId: string; firstname: string; lastname: string; email: string }>> {
  const result = new Map<
    string,
    { userId: string; firstname: string; lastname: string; email: string }
  >();
  const uniqueIds = [...new Set(userIds)];
  await Promise.all(
    uniqueIds.map(async (id) => {
      const user = await getUserById(id);
      if (user) {
        result.set(id, {
          userId: user.userId,
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
        });
      }
    }),
  );
  return result;
}
