import { Router } from "express";
import { getFeedEvents } from "../data/feed.js";
import { getListById } from "../data/lists.js";
import { getRecentlyUsedListIds } from "../data/listUsage.js";
import { requireAuth } from "../middleware/auth.js";
import type { WordList } from "../types.js";

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

dashboardRouter.get("/", async (req, res) => {
  const user = req.appUser!;
  // Mirrors the legacy app's default: show what happened since the user's
  // previous (not current) login, so a fresh sign-in doesn't hide its own
  // triggering events.
  const since = user.previousLoginAt ?? 0;

  const [feed, recentListIds] = await Promise.all([
    getFeedEvents(user.userId, since),
    getRecentlyUsedListIds(user.userId, 5),
  ]);
  const recentLists = (await Promise.all(recentListIds.map(getListById))).filter(
    (list): list is WordList => list !== null && list.active,
  );

  res.json({ status: "success", data: { feed, recentLists } });
});
