import { db } from "../firebase.js";
import type { QuizAnswerType, QuizDirection, WordStats } from "../types.js";

const answersOf = (userId: string) => db.collection("users").doc(userId).collection("answers");

export interface NewAnswer {
  wordId: string;
  listId: string;
  correct: boolean;
  direction: QuizDirection;
  type: QuizAnswerType;
}

export async function addAnswers(userId: string, answers: NewAnswer[]): Promise<number> {
  if (answers.length === 0) return 0;
  const batch = db.batch();
  const collection = answersOf(userId);
  const now = Date.now();
  for (const answer of answers) {
    batch.set(collection.doc(), { ...answer, answeredAt: now });
  }
  await batch.commit();
  return answers.length;
}

// One read of the whole subcollection is simple and cheap at hobby-app
// scale; if answer volume ever grows large this would want pagination or
// per-list queries instead.
export async function getWordStatsForUser(userId: string): Promise<Map<string, WordStats>> {
  const snap = await answersOf(userId).get();
  const stats = new Map<string, WordStats>();
  for (const doc of snap.docs) {
    const data = doc.data();
    const existing = stats.get(data.wordId) ?? {
      attempts: 0,
      correctCount: 0,
      lastAnsweredAt: null,
    };
    existing.attempts += 1;
    if (data.correct) existing.correctCount += 1;
    existing.lastAnsweredAt = Math.max(existing.lastAnsweredAt ?? 0, data.answeredAt);
    stats.set(data.wordId, existing);
  }
  return stats;
}
