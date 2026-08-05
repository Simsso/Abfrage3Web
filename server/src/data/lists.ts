import { db } from "../firebase.js";
import type { Word, WordList } from "../types.js";

const lists = db.collection("lists");
const wordsOf = (listId: string) => lists.doc(listId).collection("words");

function toWordList(doc: FirebaseFirestore.DocumentSnapshot): WordList {
  const data = doc.data()!;
  return {
    listId: doc.id,
    name: data.name,
    creatorId: data.creatorId,
    comment: data.comment ?? "",
    language1: data.language1 ?? "First language",
    language2: data.language2 ?? "Second language",
    createdAt: data.createdAt,
    active: data.active,
  };
}

function toWord(doc: FirebaseFirestore.DocumentSnapshot): Word {
  const data = doc.data()!;
  return {
    wordId: doc.id,
    listId: doc.ref.parent.parent!.id,
    language1: data.language1,
    language2: data.language2,
    comment: data.comment ?? "",
    status: data.status,
    createdById: data.createdById,
    createdAt: data.createdAt,
  };
}

export async function createList(creatorId: string, name: string): Promise<WordList> {
  const ref = await lists.add({
    name,
    creatorId,
    comment: "",
    language1: "First language",
    language2: "Second language",
    createdAt: Date.now(),
    active: true,
  });
  return (await getListById(ref.id))!;
}

export async function getListById(listId: string): Promise<WordList | null> {
  const doc = await lists.doc(listId).get();
  return doc.exists ? toWordList(doc) : null;
}

export async function getListsOwnedByUser(userId: string): Promise<WordList[]> {
  const snap = await lists
    .where("creatorId", "==", userId)
    .where("active", "==", true)
    .get();
  return snap.docs.map(toWordList).sort((a, b) => a.name.localeCompare(b.name));
}

export async function renameList(
  userId: string,
  listId: string,
  name: string,
): Promise<boolean> {
  const doc = await lists.doc(listId).get();
  if (!doc.exists || doc.data()!.creatorId !== userId) return false;
  await lists.doc(listId).update({ name });
  return true;
}

export async function setListLanguages(
  userId: string,
  listId: string,
  language1: string,
  language2: string,
): Promise<boolean> {
  const doc = await lists.doc(listId).get();
  if (!doc.exists || doc.data()!.creatorId !== userId) return false;
  await lists.doc(listId).update({ language1, language2 });
  return true;
}

export async function deleteList(userId: string, listId: string): Promise<boolean> {
  const doc = await lists.doc(listId).get();
  if (!doc.exists || doc.data()!.creatorId !== userId) return false;
  await lists.doc(listId).update({ active: false });
  return true;
}

export async function getWordsOfList(listId: string): Promise<Word[]> {
  const snap = await wordsOf(listId).where("status", "==", 1).get();
  return snap.docs.map(toWord).sort((a, b) => b.wordId.localeCompare(a.wordId));
}

export async function addWord(
  createdById: string,
  listId: string,
  language1: string,
  language2: string,
  comment: string,
): Promise<Word> {
  const ref = await wordsOf(listId).add({
    language1,
    language2,
    comment,
    status: 1,
    createdById,
    createdAt: Date.now(),
  });
  const doc = await ref.get();
  return toWord(doc);
}

export async function updateWord(
  listId: string,
  wordId: string,
  language1: string,
  language2: string,
  comment: string,
): Promise<boolean> {
  const ref = wordsOf(listId).doc(wordId);
  const doc = await ref.get();
  if (!doc.exists) return false;
  await ref.update({ language1, language2, comment });
  return true;
}

export async function removeWord(listId: string, wordId: string): Promise<boolean> {
  const ref = wordsOf(listId).doc(wordId);
  const doc = await ref.get();
  if (!doc.exists) return false;
  await ref.update({ status: 0 });
  return true;
}
