// One-off migration: legacy Abfrage3 MySQL database -> Firestore.
//
// Usage:
//   1. Load the MySQL export into a local MySQL server (e.g.
//      `mysql -u root abfrage3 < export.sql`).
//   2. Dry run against the Firebase emulator (safe, default):
//        FIRESTORE_EMULATOR_HOST=localhost:8080 GCLOUD_PROJECT=demo-abfrage3 \
//          npm run migrate
//   3. Real run against production Firestore: unset FIRESTORE_EMULATOR_HOST,
//      set GOOGLE_APPLICATION_CREDENTIALS (or run with `gcloud auth
//      application-default login`) and GCLOUD_PROJECT to the real project,
//      then `npm run migrate`.
//
// MySQL connection: MYSQL_HOST/MYSQL_PORT/MYSQL_USER/MYSQL_PASSWORD/
// MYSQL_DATABASE env vars, defaulting to localhost/3306/root/(empty)/abfrage3.
//
// Design notes:
// - Deleted/inactive rows (list.active=0, word.status=0, label.active=0,
//   user.active=0) are intentionally NOT migrated — there's no value in
//   resurrecting content the user already deleted.
// - Legacy user IDs become Firestore user doc IDs as `legacy-{id}`, and
//   `firebaseUid` is set to that same string. server/src/routes/auth.ts's
//   legacy-login mints a Firebase custom token for exactly that uid, so no
//   further "claiming"/re-keying step is needed after migration.
// - PHP's time() is Unix seconds; everything here is converted to
//   milliseconds to match the rest of the app (Date.now()-based).

import { initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import mysql from "mysql2/promise";

const SECOND_TO_MS = 1000;

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST ?? "localhost",
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: process.env.MYSQL_USER ?? "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE ?? "abfrage3",
  });

  const app = initializeApp();
  const db = getFirestore(app);
  const batch = new BatchWriter(db);

  console.log(
    `Migrating into Firestore project "${process.env.GCLOUD_PROJECT ?? "(default)"}"${
      process.env.FIRESTORE_EMULATOR_HOST ? ` via emulator ${process.env.FIRESTORE_EMULATOR_HOST}` : ""
    }`,
  );

  const userIdMap = await migrateUsers(conn, db, batch);
  const listIdMap = await migrateLists(conn, batch, userIdMap);
  const wordIdMap = await migrateWords(conn, batch, listIdMap, userIdMap);
  await migrateShares(conn, batch, listIdMap, userIdMap);
  const labelIdMap = await migrateLabels(conn, batch, userIdMap);
  await migrateLabelAttachments(conn, batch, labelIdMap, listIdMap);
  await migrateAnswers(conn, batch, userIdMap, wordIdMap);
  await migrateRelationships(conn, batch, userIdMap);
  await migrateListUsage(conn, batch, userIdMap, listIdMap);

  await batch.flush();
  await conn.end();

  console.log(
    `Done. ${userIdMap.size} users, ${listIdMap.size} lists, ${wordIdMap.size} words, ${labelIdMap.size} labels.`,
  );
}

// Firestore batches cap at 500 writes; this transparently rolls over.
class BatchWriter {
  private db: Firestore;
  private batch: FirebaseFirestore.WriteBatch;
  private count = 0;
  private total = 0;

  constructor(db: Firestore) {
    this.db = db;
    this.batch = db.batch();
  }

  async set(ref: FirebaseFirestore.DocumentReference, data: object) {
    this.batch.set(ref, data);
    this.count++;
    this.total++;
    if (this.count >= 400) {
      await this.batch.commit();
      this.batch = this.db.batch();
      this.count = 0;
    }
  }

  async flush() {
    if (this.count > 0) await this.batch.commit();
    console.log(`Committed ${this.total} writes.`);
  }
}

interface LegacyUserRow {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  salt: number;
  reg_time: number;
  active: number;
}

async function migrateUsers(
  conn: mysql.Connection,
  db: Firestore,
  batch: BatchWriter,
): Promise<Map<number, string>> {
  const [rows] = await conn.query<(LegacyUserRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `user` WHERE `active` = 1",
  );
  const [settingsRows] = await conn.query<mysql.RowDataPacket[]>(
    "SELECT `user`, `newsletter_enabled` FROM `user_settings`",
  );
  const newsletterByUser = new Map(settingsRows.map((r) => [r.user, r.newsletter_enabled === 1]));

  const idMap = new Map<number, string>();
  for (const row of rows) {
    const userId = `legacy-${row.id}`;
    idMap.set(row.id, userId);
    await batch.set(db.collection("users").doc(userId), {
      firebaseUid: userId,
      email: row.email,
      firstname: row.firstname,
      lastname: row.lastname,
      newsletterEnabled: newsletterByUser.get(row.id) ?? false,
      createdAt: row.reg_time * SECOND_TO_MS,
      lastLoginAt: null,
      previousLoginAt: null,
      active: true,
      legacySalt: row.salt,
      legacyPasswordHash: row.password,
    });
  }
  return idMap;
}

interface LegacyListRow {
  id: number;
  name: string;
  creator: number;
  comment: string;
  language1: string;
  language2: string;
  creation_time: number;
}

async function migrateLists(
  conn: mysql.Connection,
  batch: BatchWriter,
  userIdMap: Map<number, string>,
): Promise<Map<number, string>> {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyListRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `list` WHERE `active` = 1",
  );
  const idMap = new Map<number, string>();
  for (const row of rows) {
    const creatorId = userIdMap.get(row.creator);
    if (!creatorId) continue; // creator's account wasn't migrated (deactivated)
    const ref = db.collection("lists").doc();
    idMap.set(row.id, ref.id);
    await batch.set(ref, {
      name: row.name,
      creatorId,
      comment: row.comment ?? "",
      language1: row.language1 || "First language",
      language2: row.language2 || "Second language",
      createdAt: row.creation_time * SECOND_TO_MS,
      active: true,
    });
  }
  return idMap;
}

interface LegacyWordRow {
  id: number;
  list: number;
  language1: string;
  language2: string;
  comment: string;
  time: number;
  user: number;
}

async function migrateWords(
  conn: mysql.Connection,
  batch: BatchWriter,
  listIdMap: Map<number, string>,
  userIdMap: Map<number, string>,
): Promise<Map<number, { newListId: string; newWordId: string }>> {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyWordRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `word` WHERE `status` = 1",
  );
  const idMap = new Map<number, { newListId: string; newWordId: string }>();
  for (const row of rows) {
    const newListId = listIdMap.get(row.list);
    if (!newListId) continue; // list wasn't migrated (deleted, or orphaned reference)
    const ref = db.collection("lists").doc(newListId).collection("words").doc();
    idMap.set(row.id, { newListId, newWordId: ref.id });
    await batch.set(ref, {
      language1: row.language1,
      language2: row.language2,
      comment: row.comment ?? "",
      status: 1,
      createdById: userIdMap.get(row.user) ?? null,
      createdAt: row.time * SECOND_TO_MS,
    });
  }
  return idMap;
}

interface LegacyShareRow {
  user: number;
  list: number;
  permissions: number;
  time: number;
}

async function migrateShares(
  conn: mysql.Connection,
  batch: BatchWriter,
  listIdMap: Map<number, string>,
  userIdMap: Map<number, string>,
) {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyShareRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `share` WHERE `permissions` <> 0",
  );
  for (const row of rows) {
    const newListId = listIdMap.get(row.list);
    const sharedWithUserId = userIdMap.get(row.user);
    if (!newListId || !sharedWithUserId) continue;
    const ref = db.collection("lists").doc(newListId).collection("shares").doc(sharedWithUserId);
    await batch.set(ref, {
      permissions: row.permissions === 2 ? 2 : 1,
      sharedAt: row.time * SECOND_TO_MS,
    });
  }
}

interface LegacyLabelRow {
  id: number;
  name: string;
  user: number;
  parent: number;
}

async function migrateLabels(
  conn: mysql.Connection,
  batch: BatchWriter,
  userIdMap: Map<number, string>,
): Promise<Map<number, string>> {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyLabelRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `label` WHERE `active` = 1",
  );
  const idMap = new Map<number, string>();
  const pendingParents: { newLabelId: string; legacyParentId: number }[] = [];

  for (const row of rows) {
    const ownerId = userIdMap.get(row.user);
    if (!ownerId) continue;
    const ref = db.collection("labels").doc();
    idMap.set(row.id, ref.id);
    await batch.set(ref, {
      ownerId,
      name: row.name,
      parentLabelId: null,
      active: true,
    });
    if (row.parent) pendingParents.push({ newLabelId: ref.id, legacyParentId: row.parent });
  }

  // Second pass: parent labels may have a larger legacy id than their
  // children (insertion order isn't guaranteed to be hierarchical), so
  // resolve parentLabelId only after every label has a new id.
  for (const { newLabelId, legacyParentId } of pendingParents) {
    const newParentId = idMap.get(legacyParentId);
    if (!newParentId) continue;
    await batch.set(db.collection("labels").doc(newLabelId), { parentLabelId: newParentId });
  }

  return idMap;
}

interface LegacyLabelAttachmentRow {
  list: number;
  label: number;
}

async function migrateLabelAttachments(
  conn: mysql.Connection,
  batch: BatchWriter,
  labelIdMap: Map<number, string>,
  listIdMap: Map<number, string>,
) {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyLabelAttachmentRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `label_attachment` WHERE `active` = 1",
  );
  for (const row of rows) {
    const newLabelId = labelIdMap.get(row.label);
    const newListId = listIdMap.get(row.list);
    if (!newLabelId || !newListId) continue;
    const ref = db.collection("labels").doc(newLabelId).collection("attachments").doc(newListId);
    await batch.set(ref, { active: true });
  }
}

interface LegacyAnswerRow {
  user: number;
  word: number;
  correct: number;
  direction: number;
  type: number;
  time: number;
}

async function migrateAnswers(
  conn: mysql.Connection,
  batch: BatchWriter,
  userIdMap: Map<number, string>,
  wordIdMap: Map<number, { newListId: string; newWordId: string }>,
) {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyAnswerRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `answer`",
  );
  for (const row of rows) {
    const newUserId = userIdMap.get(row.user);
    const wordRef = wordIdMap.get(row.word);
    if (!newUserId || !wordRef) continue;
    const ref = db.collection("users").doc(newUserId).collection("answers").doc();
    await batch.set(ref, {
      wordId: wordRef.newWordId,
      listId: wordRef.newListId,
      correct: row.correct === 1,
      direction: row.direction === 2 ? 2 : 1,
      type: row.type === 2 ? 2 : 1,
      answeredAt: row.time * SECOND_TO_MS,
    });
  }
}

interface LegacyRelationshipRow {
  user1: number;
  user2: number;
  time: number;
  type: number;
}

async function migrateRelationships(
  conn: mysql.Connection,
  batch: BatchWriter,
  userIdMap: Map<number, string>,
) {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyRelationshipRow & mysql.RowDataPacket)[]>(
    "SELECT * FROM `relationship` WHERE `type` = 1",
  );
  for (const row of rows) {
    const newUser1 = userIdMap.get(row.user1);
    const newUser2 = userIdMap.get(row.user2);
    if (!newUser1 || !newUser2) continue;
    const addedAt = row.time * SECOND_TO_MS;
    await batch.set(
      db.collection("relationships").doc(newUser1).collection("added").doc(newUser2),
      { addedAt },
    );
    await batch.set(
      db.collection("relationships").doc(newUser2).collection("addedBy").doc(newUser1),
      { addedAt },
    );
  }
}

interface LegacyListUsageRow {
  user: number;
  list: number;
  time: number;
}

async function migrateListUsage(
  conn: mysql.Connection,
  batch: BatchWriter,
  userIdMap: Map<number, string>,
  listIdMap: Map<number, string>,
) {
  const db = getFirestore();
  const [rows] = await conn.query<(LegacyListUsageRow & mysql.RowDataPacket)[]>(
    "SELECT `user`, `list`, MAX(`time`) AS `time` FROM `list_usage` GROUP BY `user`, `list`",
  );
  for (const row of rows) {
    const newUserId = userIdMap.get(row.user);
    const newListId = listIdMap.get(row.list);
    if (!newUserId || !newListId) continue;
    const ref = db.collection("users").doc(newUserId).collection("listUsage").doc(newListId);
    await batch.set(ref, { lastUsedAt: row.time * SECOND_TO_MS });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
