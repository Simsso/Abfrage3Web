import { describe, expect, it } from "vitest";
import { GROUP_SIZE, QuizSession } from "./quiz";
import type { QuizWord } from "../types";

function makeWord(id: string, attempts = 0, correctCount = 0): QuizWord {
  return {
    wordId: id,
    listId: "list-1",
    language1: id,
    language2: id,
    comment: "",
    status: 1,
    createdById: "user-1",
    createdAt: 0,
    stats: { attempts, correctCount, lastAnsweredAt: null },
  };
}

function drain(session: QuizSession, alwaysCorrect: boolean): string[] {
  const order: string[] = [];
  while (!session.isFinished) {
    const item = session.current;
    if (!item) break;
    order.push(item.word.wordId);
    session.submitAnswer(alwaysCorrect);
  }
  return order;
}

describe("QuizSession random/inOrder/belowAverage", () => {
  const words = [makeWord("a"), makeWord("b"), makeWord("c"), makeWord("d")];

  it("asks every word exactly once in random mode", () => {
    const session = new QuizSession(words, "random", "forward");
    const asked = drain(session, true);
    expect(asked.sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("preserves list order in inOrder mode", () => {
    const session = new QuizSession(words, "inOrder", "forward");
    const asked = drain(session, true);
    expect(asked).toEqual(["a", "b", "c", "d"]);
  });

  it("asks lower-accuracy words first in belowAverage mode", () => {
    const mixed = [
      makeWord("high-accuracy", 10, 10), // 100%
      makeWord("never-answered"), // treated as lowest
      makeWord("low-accuracy", 10, 1), // 10%
    ];
    const session = new QuizSession(mixed, "belowAverage", "forward");
    const asked = drain(session, true);
    expect(asked).toEqual(["never-answered", "low-accuracy", "high-accuracy"]);
  });

  it("reports finished only after every word has been asked", () => {
    const session = new QuizSession(words, "random", "forward");
    expect(session.isFinished).toBe(false);
    drain(session, true);
    expect(session.isFinished).toBe(true);
    expect(session.progress).toEqual({ asked: 4, total: 4 });
  });
});

describe("QuizSession group mode", () => {
  it("requeues a word within its group until answered correctly", () => {
    const words = [makeWord("a"), makeWord("b")];
    const session = new QuizSession(words, "group", "forward");

    const first = session.current!;
    session.submitAnswer(false); // wrong -> goes to back of the group round
    expect(session.isFinished).toBe(false);

    const second = session.current!;
    expect(second.word.wordId).not.toBe(first.word.wordId);
    session.submitAnswer(true);

    // The missed word should come back before the group (and session) ends.
    const third = session.current!;
    expect(third.word.wordId).toBe(first.word.wordId);
    session.submitAnswer(true);

    expect(session.isFinished).toBe(true);
  });

  it("only finishes once every group has been cleared", () => {
    const words = Array.from({ length: GROUP_SIZE + 2 }, (_, i) => makeWord(`word-${i}`));
    const session = new QuizSession(words, "group", "forward");
    const uniqueAsked = new Set<string>();
    let iterations = 0;
    while (!session.isFinished && iterations < 1000) {
      uniqueAsked.add(session.current!.word.wordId);
      session.submitAnswer(true);
      iterations++;
    }
    expect(session.isFinished).toBe(true);
    expect(uniqueAsked.size).toBe(words.length);
  });
});
