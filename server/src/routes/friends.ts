import { Router } from "express";
import { z } from "zod";
import { addFriend, getAddedUsers, getUsersWhoAddedYou, removeFriend } from "../data/relationships.js";
import { findUserByEmail, toPublicUser } from "../data/users.js";
import { requireAuth } from "../middleware/auth.js";
import { AddFriendResult } from "../types.js";

export const friendsRouter = Router();
friendsRouter.use(requireAuth);

friendsRouter.get("/added", async (req, res) => {
  const friends = await getAddedUsers(req.appUser!.userId);
  res.json({ status: "success", data: friends });
});

friendsRouter.get("/added-by", async (req, res) => {
  const friends = await getUsersWhoAddedYou(req.appUser!.userId);
  res.json({ status: "success", data: friends });
});

const addFriendSchema = z.object({ email: z.string().email() });

friendsRouter.post("/", async (req, res) => {
  const parsed = addFriendSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: "error", data: "invalid request" });
    return;
  }
  const userId = req.appUser!.userId;
  const target = await findUserByEmail(parsed.data.email);
  if (!target) {
    res.json({ status: "success", data: { code: AddFriendResult.EmailNotFound } });
    return;
  }
  if (target.userId === userId) {
    res.json({ status: "success", data: { code: AddFriendResult.CannotAddSelf } });
    return;
  }
  const code = await addFriend(userId, target.userId);
  res.json({ status: "success", data: { code, user: toPublicUser(target) } });
});

friendsRouter.delete("/:userId", async (req, res) => {
  await removeFriend(req.appUser!.userId, req.params.userId);
  res.json({ status: "success", data: 1 });
});
