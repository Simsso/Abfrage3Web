import type { QuizWord } from "../types";

export type QuizAlgorithm = "random" | "belowAverage" | "inOrder" | "group";
export type QuizDirectionSetting = "forward" | "reverse" | "both"; // forward = language1 -> language2

export interface QuizItem {
  word: QuizWord;
  direction: 1 | 2;
}

export const GROUP_SIZE = 6;

function accuracy(word: QuizWord): number {
  // Never-answered words have no track record, so they're prioritized ahead
  // of anything with a recorded (even perfect) accuracy.
  if (word.stats.attempts === 0) return -1;
  return word.stats.correctCount / word.stats.attempts;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function expandForDirection(words: QuizWord[], direction: QuizDirectionSetting): QuizItem[] {
  if (direction === "forward") return words.map((word) => ({ word, direction: 1 }));
  if (direction === "reverse") return words.map((word) => ({ word, direction: 2 }));
  // "both": ask each word once, in a randomly chosen direction, rather than
  // doubling every word into two separate questions.
  return words.map((word) => ({ word, direction: Math.random() < 0.5 ? 1 : 2 }));
}

// Runs one quiz session over a fixed pool of words. Random / in-order /
// below-average ask every word exactly once, in different orders. Group
// mode batches words into chunks of GROUP_SIZE and repeats each chunk,
// dropping words as soon as they're answered correctly, until the whole
// chunk is cleared before moving to the next one.
export class QuizSession {
  readonly algorithm: QuizAlgorithm;
  readonly totalCount: number;
  private queue: QuizItem[] = [];
  private askedCount = 0;
  private groups: QuizItem[][] = [];
  private groupIndex = 0;
  private groupRound: QuizItem[] = [];

  constructor(words: QuizWord[], algorithm: QuizAlgorithm, direction: QuizDirectionSetting) {
    this.algorithm = algorithm;
    const items = expandForDirection(words, direction);
    this.totalCount = items.length;

    switch (algorithm) {
      case "random":
        this.queue = shuffle(items);
        break;
      case "inOrder":
        this.queue = items;
        break;
      case "belowAverage":
        this.queue = [...items].sort((a, b) => accuracy(a.word) - accuracy(b.word));
        break;
      case "group":
        this.groups = chunk(shuffle(items), GROUP_SIZE);
        this.groupRound = shuffle(this.groups[0] ?? []);
        break;
    }
  }

  get current(): QuizItem | null {
    if (this.algorithm === "group") return this.groupRound[0] ?? null;
    return this.queue[0] ?? null;
  }

  get progress(): { asked: number; total: number } {
    return { asked: this.askedCount, total: this.totalCount };
  }

  get isFinished(): boolean {
    if (this.algorithm === "group") return this.groupIndex >= this.groups.length;
    return this.queue.length === 0;
  }

  submitAnswer(correct: boolean): void {
    this.askedCount += 1;
    if (this.algorithm === "group") {
      const [item, ...rest] = this.groupRound;
      if (!item) return;
      // Wrong answers go to the back of the current group's round instead
      // of being dropped, so the word comes back before moving on.
      this.groupRound = correct ? rest : [...rest, item];
      if (this.groupRound.length === 0) {
        this.groupIndex += 1;
        this.groupRound = shuffle(this.groups[this.groupIndex] ?? []);
      }
      return;
    }
    this.queue = this.queue.slice(1);
  }
}
