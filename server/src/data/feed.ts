import { db } from "../firebase.js";
import { getSimpleUsersByIds } from "./users.js";
import type { FeedEvent } from "../types.js";

// Sharing isn't built yet, so the only feed source right now is "someone
// added you as a friend" — see relationships.ts for the addedBy
// subcollection this reads. More event types get merged in here once
// list sharing exists.
export async function getFeedEvents(userId: string, since: number): Promise<FeedEvent[]> {
  const snap = await db
    .collection("relationships")
    .doc(userId)
    .collection("addedBy")
    .where("addedAt", ">=", since)
    .get();

  const otherUserIds = snap.docs.map((doc) => doc.id);
  const users = await getSimpleUsersByIds(otherUserIds);

  return snap.docs
    .map((doc): FeedEvent | null => {
      const user = users.get(doc.id);
      if (!user) return null;
      return { type: "user-added", at: doc.data().addedAt, user };
    })
    .filter((event): event is FeedEvent => event !== null)
    .sort((a, b) => b.at - a.at);
}
