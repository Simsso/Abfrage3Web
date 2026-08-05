import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { db } from "./firebase.js";
import { authRouter } from "./routes/auth.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { friendsRouter } from "./routes/friends.js";
import { listsRouter } from "./routes/lists.js";
import { meRouter } from "./routes/me.js";
import { quizRouter } from "./routes/quiz.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/lists", listsRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/friends", friendsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/me", meRouter);

// Basic liveness check plus a Firestore round-trip, so wiring against the
// emulator (or real Firestore in production) is verifiable with one request.
app.get("/api/health", async (_req, res) => {
  const ref = db.collection("_health").doc("check");
  await ref.set({ checkedAt: Date.now() });
  const snapshot = await ref.get();
  res.json({ status: "ok", firestore: snapshot.data() });
});

// In production the Docker image places the built Vite frontend at
// web-dist/ next to this compiled server (see Dockerfile). Locally, the
// frontend is served by Vite's own dev server instead, so this is skipped
// when the directory doesn't exist.
const webDist = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web-dist");
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(webDist, "index.html"));
  });
}

const port = process.env.PORT ? Number(process.env.PORT) : 8081;
app.listen(port, () => {
  console.log(`Abfrage3 server listening on http://localhost:${port}`);
});
