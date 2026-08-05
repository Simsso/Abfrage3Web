import { Router } from "express";
import { z } from "zod";
import {
  addWord,
  createList,
  deleteList,
  getListById,
  getListsOwnedByUser,
  getWordsOfList,
  removeWord,
  renameList,
  setListLanguages,
  updateWord,
} from "../data/lists.js";
import { recordListUsage } from "../data/listUsage.js";
import { requireAuth } from "../middleware/auth.js";

export const listsRouter = Router();
listsRouter.use(requireAuth);

// Ownership check shared by every single-list route. Sharing (view/edit
// permissions for non-owners) lands alongside the sharing-panel UI later;
// for now only the creator can see or touch their own lists.
async function requireOwnedList(listId: string, userId: string) {
  const list = await getListById(listId);
  if (!list || !list.active || list.creatorId !== userId) return null;
  return list;
}

listsRouter.get("/", async (req, res) => {
  const lists = await getListsOwnedByUser(req.appUser!.userId);
  res.json({ status: "success", data: lists });
});

const createListSchema = z.object({ name: z.string().min(1).max(200) });

listsRouter.post("/", async (req, res) => {
  const parsed = createListSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const list = await createList(req.appUser!.userId, parsed.data.name);
  res.status(201).json({ status: "success", data: list });
});

listsRouter.get("/:listId", async (req, res) => {
  const list = await requireOwnedList(req.params.listId, req.appUser!.userId);
  if (!list) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  const words = await getWordsOfList(list.listId);
  await recordListUsage(req.appUser!.userId, list.listId);
  res.json({ status: "success", data: { ...list, words } });
});

const patchListSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  language1: z.string().max(50).optional(),
  language2: z.string().max(50).optional(),
});

listsRouter.patch("/:listId", async (req, res) => {
  const parsed = patchListSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const { listId } = req.params;
  const userId = req.appUser!.userId;
  const { name, language1, language2 } = parsed.data;

  if (name !== undefined && !(await renameList(userId, listId, name))) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  if (language1 !== undefined && language2 !== undefined) {
    if (!(await setListLanguages(userId, listId, language1, language2))) {
      res.status(404).json({ status: "error", data: "not found" });
      return;
    }
  }
  const list = await getListById(listId);
  res.json({ status: "success", data: list });
});

listsRouter.delete("/:listId", async (req, res) => {
  const ok = await deleteList(req.appUser!.userId, req.params.listId);
  if (!ok) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  res.json({ status: "success", data: 1 });
});

const wordSchema = z.object({
  language1: z.string().min(1).max(500),
  language2: z.string().min(1).max(500),
  comment: z.string().max(1000).optional().default(""),
});

listsRouter.post("/:listId/words", async (req, res) => {
  const list = await requireOwnedList(req.params.listId, req.appUser!.userId);
  if (!list) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  const parsed = wordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const word = await addWord(
    req.appUser!.userId,
    list.listId,
    parsed.data.language1,
    parsed.data.language2,
    parsed.data.comment,
  );
  res.status(201).json({ status: "success", data: word });
});

listsRouter.patch("/:listId/words/:wordId", async (req, res) => {
  const list = await requireOwnedList(req.params.listId, req.appUser!.userId);
  if (!list) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  const parsed = wordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const ok = await updateWord(
    list.listId,
    req.params.wordId,
    parsed.data.language1,
    parsed.data.language2,
    parsed.data.comment,
  );
  if (!ok) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  res.json({ status: "success", data: 1 });
});

listsRouter.delete("/:listId/words/:wordId", async (req, res) => {
  const list = await requireOwnedList(req.params.listId, req.appUser!.userId);
  if (!list) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  const ok = await removeWord(list.listId, req.params.wordId);
  if (!ok) {
    res.status(404).json({ status: "error", data: "not found" });
    return;
  }
  res.json({ status: "success", data: 1 });
});
