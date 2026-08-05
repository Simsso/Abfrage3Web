export interface AppUser {
  userId: string;
  firebaseUid: string;
  email: string;
  firstname: string;
  lastname: string;
  newsletterEnabled: boolean;
  createdAt: number;
  lastLoginAt: number | null;
  previousLoginAt: number | null;
  active: boolean;
  // True for migrated legacy accounts (email+password login); false for
  // Google-only accounts, which have no password stored server-side.
  hasPassword: boolean;
}

export interface WordList {
  listId: string;
  name: string;
  creatorId: string;
  comment: string;
  language1: string;
  language2: string;
  createdAt: number;
  active: boolean;
}

export interface Word {
  wordId: string;
  listId: string;
  language1: string;
  language2: string;
  comment: string;
  status: number;
  createdById: string;
  createdAt: number;
}

export interface WordListWithWords extends WordList {
  words: Word[];
}

export type QuizDirectionCode = 1 | 2; // 1 = language1->language2, 2 = language2->language1
export type QuizAnswerTypeCode = 1 | 2; // 1 = free-text box, 2 = known/not-sure/no-idea buttons

export interface WordStats {
  attempts: number;
  correctCount: number;
  lastAnsweredAt: number | null;
}

export interface QuizWord extends Word {
  stats: WordStats;
}

export interface QuizList extends WordList {
  words: QuizWord[];
}

export interface AnswerUpload {
  wordId: string;
  listId: string;
  correct: boolean;
  direction: QuizDirectionCode;
  type: QuizAnswerTypeCode;
}

export interface Friend {
  userId: string;
  firstname: string;
  lastname: string;
  email: string;
  bidirectional: boolean;
}

// -1 = email not found, -2 = can't add yourself, 1 = added, 2 = already added
export type AddFriendResultCode = -1 | -2 | 1 | 2;
export const AddFriendResult = {
  EmailNotFound: -1,
  CannotAddSelf: -2,
  Added: 1,
  AlreadyAdded: 2,
} as const satisfies Record<string, AddFriendResultCode>;

export interface SimpleUser {
  userId: string;
  firstname: string;
  lastname: string;
  email: string;
}

export interface UserAddedFeedEvent {
  type: "user-added";
  at: number;
  user: SimpleUser;
}
export type FeedEvent = UserAddedFeedEvent;

export interface DashboardData {
  feed: FeedEvent[];
  recentLists: WordList[];
}
