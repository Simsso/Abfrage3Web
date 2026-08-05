import { db } from "../firebase.js";

const usageOf = (userId: string) => db.collection("users").doc(userId).collection("listUsage");

export async function recordListUsage(userId: string, listId: string): Promise<void> {
  await usageOf(userId).doc(listId).set({ lastUsedAt: Date.now() });
}

export async function getRecentlyUsedListIds(userId: string, limit: number): Promise<string[]> {
  const snap = await usageOf(userId).orderBy("lastUsedAt", "desc").limit(limit).get();
  return snap.docs.map((doc) => doc.id);
}
