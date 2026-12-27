# Abfrage3Web

Abfrage3 is an online vocabulary trainer with functionality to create, share and organize word
lists. Its purpose is to make learning vocabulary of a foreign language more efficient.

The website can be found at https://abfrage3.timodenk.com

Originally written in PHP, rewritten as a stateless Node.js/Express backend (`server/`) backed by
Firestore, with a React/Vite frontend (`web/`), deployed on Cloud Run.

## Development

```
npm install
npm run dev
```

Runs the Firebase emulators (Firestore + Auth), the backend, and the frontend together. See
`server/` and `web/` for their respective source.

## Deployment

```
gcloud run deploy abfrage3 --source . --project=abfrage3 --region=us-central1 \
  --service-account=abfrage3-sa@abfrage3.iam.gserviceaccount.com
```

The service runs as `abfrage3-sa`, which only has `roles/datastore.user` (default database),
`roles/logging.logWriter`, and Token Creator on itself (for `createCustomToken`). Builds run as
the default compute service account, which only has `roles/run.builder`.
