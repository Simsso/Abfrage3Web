import { db } from "../firebase.js";
import { getSimpleUsersByIds } from "./users.js";
import { AddFriendResult, type Friend } from "../types.js";

const relationships = db.collection("relationships");
const addedOf = (userId: string) => relationships.doc(userId).collection("added");
const addedByOf = (userId: string) => relationships.doc(userId).collection("addedBy");

// Denormalized both ways (added + addedBy) so "who have I added" and "who
// has added me" are both plain subcollection reads, no collectionGroup
// queries needed.
export async function addFriend(
  userId: string,
  targetUserId: string,
): Promise<AddFriendResult.Added | AddFriendResult.AlreadyAdded> {
  const existing = await addedOf(userId).doc(targetUserId).get();
  const now = Date.now();
  await Promise.all([
    addedOf(userId).doc(targetUserId).set({ addedAt: now }),
    addedByOf(targetUserId).doc(userId).set({ addedAt: now }),
  ]);
  return existing.exists ? AddFriendResult.AlreadyAdded : AddFriendResult.Added;
}

export async function removeFriend(userId: string, targetUserId: string): Promise<void> {
  await Promise.all([
    addedOf(userId).doc(targetUserId).delete(),
    addedByOf(targetUserId).doc(userId).delete(),
  ]);
}

async function toFriendList(
  userId: string,
  otherUserIds: string[],
  bidirectionalCheck: (otherUserId: string) => Promise<boolean>,
): Promise<Friend[]> {
  const users = await getSimpleUsersByIds(otherUserIds);
  const friends = await Promise.all(
    otherUserIds.map(async (otherUserId) => {
      const user = users.get(otherUserId);
      if (!user) return null;
      return { ...user, bidirectional: await bidirectionalCheck(otherUserId) };
    }),
  );
  return friends
    .filter((f): f is Friend => f !== null)
    .sort((a, b) => a.firstname.localeCompare(b.firstname));
}

export async function getAddedUsers(userId: string): Promise<Friend[]> {
  const snap = await addedOf(userId).get();
  const otherUserIds = snap.docs.map((doc) => doc.id);
  return toFriendList(userId, otherUserIds, async (otherUserId) => {
    const doc = await addedByOf(userId).doc(otherUserId).get();
    return doc.exists;
  });
}

export async function getUsersWhoAddedYou(userId: string): Promise<Friend[]> {
  const snap = await addedByOf(userId).get();
  const otherUserIds = snap.docs.map((doc) => doc.id);
  return toFriendList(userId, otherUserIds, async (otherUserId) => {
    const doc = await addedOf(userId).doc(otherUserId).get();
    return doc.exists;
  });
}
