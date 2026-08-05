import { Router } from "express";
import { z } from "zod";
import { addAnswers, getWordStatsForUser } from "../data/answers.js";
import { getListsOwnedByUser, getWordsOfList } from "../data/lists.js";
import { requireAuth } from "../middleware/auth.js";
import type { QuizList, WordStats } from "../types.js";

export const quizRouter = Router();
quizRouter.use(requireAuth);

const emptyStats: WordStats = { attempts: 0, correctCount: 0, lastAnsweredAt: null };

// Everything needed to run a quiz session client-side: owned lists with
// their words, each word annotated with this user's answer history so the
// frontend's algorithms (random / below-average / in-order / group) can
// pick what to ask without another round trip.
quizRouter.get("/data", async (req, res) => {
  const userId = req.appUser!.userId;
  const [lists, stats] = await Promise.all([
    getListsOwnedByUser(userId),
    getWordStatsForUser(userId),
  ]);

  const quizLists: QuizList[] = await Promise.all(
    lists.map(async (list) => {
      const words = await getWordsOfList(list.listId);
      return {
        ...list,
        words: words.map((word) => ({ ...word, stats: stats.get(word.wordId) ?? emptyStats })),
      };
    }),
  );

  res.json({ status: "success", data: quizLists });
});

const answerSchema = z.object({
  wordId: z.string().min(1),
  listId: z.string().min(1),
  correct: z.boolean(),
  direction: z.union([z.literal(1), z.literal(2)]),
  type: z.union([z.literal(1), z.literal(2)]),
});
const answersSchema = z.object({ answers: z.array(answerSchema).max(500) });

quizRouter.post("/answers", async (req, res) => {
  const parsed = answersSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const count = await addAnswers(req.appUser!.userId, parsed.data.answers);
  res.json({ status: "success", data: { count } });
});
