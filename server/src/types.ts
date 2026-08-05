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
  // Soft-delete flag for account deletion; inactive accounts can no longer
  // authenticate (see findUserByFirebaseUid / findUserByEmail).
  active: boolean;
  // Present only for accounts migrated from the legacy MySQL database.
  legacySalt?: number;
  legacyPasswordHash?: string;
}

export interface SimpleUser {
  userId: string;
  firstname: string;
  lastname: string;
  email: string;
}

export type SharePermission = 1 | 2; // 1 = can view, 2 = can edit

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
  status: number; // 1 = active, 0 = removed
  createdById: string;
  createdAt: number;
}

export interface Share {
  listId: string;
  userId: string;
  permissions: SharePermission;
  sharedAt: number;
}

export interface Label {
  labelId: string;
  ownerId: string;
  name: string;
  parentLabelId: string | null;
  active: boolean;
}

export interface LabelAttachment {
  labelId: string;
  listId: string;
  active: boolean;
}

// direction: which way the word was asked. type: which answer UI was used.
export type QuizDirection = 1 | 2; // 1 = language1->language2, 2 = language2->language1
export type QuizAnswerType = 1 | 2; // 1 = free-text box, 2 = known/not-sure/no-idea buttons

export interface Answer {
  answerId: string;
  wordId: string;
  listId: string;
  correct: boolean;
  direction: QuizDirection;
  type: QuizAnswerType;
  answeredAt: number;
}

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

export interface Friend extends SimpleUser {
  // true when both users have added each other.
  bidirectional: boolean;
}

// Only "user-added" exists so far since list sharing (which drove the
// "list shared with you" / "word added to a shared list" events in the
// legacy app) isn't built yet. Extend this union when sharing lands.
export interface UserAddedFeedEvent {
  type: "user-added";
  at: number;
  user: SimpleUser;
}
export type FeedEvent = UserAddedFeedEvent;

export const enum AddFriendResult {
  EmailNotFound = -1,
  CannotAddSelf = -2,
  Added = 1,
  AlreadyAdded = 2,
}
